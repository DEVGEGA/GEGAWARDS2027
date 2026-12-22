<?php

use App\Models\Candidate;
use App\Models\Nomination;
use App\Models\Nominator;
use App\Models\Nominee;
use App\Models\Phase;
use App\Models\User;
use App\Support\Contact;
use App\Support\Jury;
use App\Support\Phases;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function juryPhase(string $key, int $from, int $to): void
{
    Phase::updateOrCreate(['key' => $key], ['opens_at' => now()->addDays($from), 'closes_at' => now()->addDays($to)]);
    Phases::flush();
}

function juryShortlist(int $count, int $category = 1): array
{
    return collect(range(1, $count))->map(function ($i) use ($category) {
        $email = "jury{$category}-{$i}@example.com";
        $nominator = Nominator::create(['name' => "N {$i}", 'email' => $email, 'email_hash' => Contact::emailHash($email)]);
        $nominee = Nominee::create(['name' => "Person {$category} {$i}", 'role' => 'Founder']);
        Nomination::create(['reference' => "GEGA-27-J{$category}{$i}", 'category_id' => $category, 'nominator_id' => $nominator->id,
            'nominee_id' => $nominee->id, 'reasons' => str_repeat('x', 60), 'status' => 'shortlisted',
            'consent_version' => '1.0', 'consent_at' => now(), 'submitted_at' => now()]);

        return $nominee->id;
    })->all();
}

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40)]);
    $this->seed(CategorySeeder::class);
    juryPhase('jury', -1, 1);
    juryPhase('voting', 10, 20);
    $this->jurors = User::factory()->count(2)->create();
    $this->ids = $this->jurors->pluck('id')->all();
});

function juryScore($jurors, array $nominees, array $stars, int $category = 1): void
{
    foreach ($jurors as $juror) {
        foreach ($nominees as $i => $id) {
            Jury::rate($juror, $category, $id, $stars[$i]);
        }
    }
}

it('lets a juror change a rating while open, and locks it after close', function () {
    [$a] = juryShortlist(1);
    $juror = $this->jurors[0];
    Jury::rate($juror, 1, $a, 2);
    expect(Jury::rate($juror, 1, $a, 4)->stars)->toBe(4);

    juryPhase('jury', -3, -1);
    expect(fn () => Jury::rate($juror, 1, $a, 5))->toThrow(DomainException::class);
});

it('publishes the top three, and needs every juror to have answered', function () {
    $n = juryShortlist(4);
    juryScore([$this->jurors[0]], $n, [5, 4, 3, 2]);
    juryPhase('jury', -3, -1);
    expect(fn () => Jury::result(1, $this->ids))->toThrow(DomainException::class);

    juryPhase('jury', -1, 1);
    juryScore([$this->jurors[1]], $n, [5, 4, 3, 2]);
    juryPhase('jury', -3, -1);
    Jury::publish(1, $this->ids, $this->jurors[0]);
    expect(Candidate::where('is_published', true)->pluck('nominee_id')->sort()->values()->all())->toBe([$n[0], $n[1], $n[2]]);
});

it('leaves a tie to the Chair, with a reason', function () {
    $n = juryShortlist(4);
    juryScore($this->jurors, $n, [5, 4, 3, 3]);
    juryPhase('jury', -3, -1);

    expect(Jury::result(1, $this->ids))->toMatchArray(['winners' => [$n[0], $n[1]], 'tied' => [$n[2], $n[3]], 'open_seats' => 1]);
    expect(fn () => Jury::publish(1, $this->ids, $this->jurors[0]))->toThrow(DomainException::class);
    expect(Jury::publish(1, $this->ids, $this->jurors[0], [$n[3]], 'Stronger evidence of impact'))->toBe([$n[0], $n[1], $n[3]]);
});

it('leaves a recused juror out of the average', function () {
    [$a, $b] = juryShortlist(2, 21);
    Jury::rate($this->jurors[0], 21, $a, 4);
    Jury::rate($this->jurors[0], 21, $b, 3);
    Jury::rate($this->jurors[1], 21, $a, null, true);
    Jury::rate($this->jurors[1], 21, $b, 4);
    juryPhase('jury', -3, -1);

    // a averages 4.0 from one juror, b averages 3.5; the jury honour has one winner.
    expect(Jury::result(21, $this->ids)['winners'])->toBe([$a]);
    Jury::publish(21, $this->ids, $this->jurors[0]);
    expect(Candidate::first()->is_published)->toBeFalse();
});

it('keeps jurors, the Chair and staff on their own screens', function () {
    juryShortlist(2);
    $juror = User::factory()->create(['role' => 'juror']);
    $chair = User::factory()->create(['role' => 'chair']);
    $admin = User::factory()->create(['role' => 'super_admin']);

    $this->actingAs($juror)->get('/jury/ratings')->assertOk();
    $this->actingAs($juror)->get('/jury/progress')->assertForbidden();
    $this->actingAs($juror)->get('/admin')->assertForbidden();
    $this->actingAs($chair)->get('/jury/progress')->assertOk();
    $this->actingAs($admin)->get('/jury/ratings')->assertForbidden();
    $this->actingAs($admin)->get('/admin/jury-ratings')->assertForbidden();

    juryPhase('jury', -3, -1);
    $this->actingAs($admin)->get('/admin/jury-ratings')->assertOk();
});
