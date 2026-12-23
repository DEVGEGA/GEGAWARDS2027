<?php

// One full season, on the real seeded dates, from before nominations to published winners.
use App\Enums\NominationStatus;
use App\Models\Candidate;
use App\Models\Nomination;
use App\Models\Phase;
use App\Models\User;
use App\Support\Ballot;
use App\Support\Contact;
use App\Support\Jury;
use App\Support\Phases;
use App\Support\Results;
use App\Support\Screening;
use Carbon\Carbon;
use Database\Seeders\CategorySeeder;
use Database\Seeders\PhaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

// Instead of moving the clock, slide every phase date so that $moment (Lagos) is now.
function seasonAt(array $original, string $moment): void
{
    $delta = now()->getTimestamp() - Carbon::parse($moment, 'Africa/Lagos')->getTimestamp();
    foreach (Phase::all() as $phase) {
        [$opens, $closes] = $original[$phase->key];
        $phase->update(['opens_at' => $opens?->copy()->addSeconds($delta), 'closes_at' => $closes?->copy()->addSeconds($delta)]);
    }
    Phases::flush();
}

function seasonAs($test, string $email)
{
    return $test->withSession(['verified' => ['channel' => 'email', 'contact_hash' => Contact::emailHash($email), 'at' => time()]]);
}

function seasonNominate($test, int $category, int $i)
{
    $email = "nominator{$category}x{$i}@example.com";

    return seasonAs($test, $email)->postJson('/api/nominations', [
        'category_id' => $category, 'nominee_name' => "Nominee {$category} {$i}", 'nominee_role' => 'Founder',
        'reasons' => str_repeat('Built real things in Ogun State. ', 4), 'nominator_name' => "Nominator {$i}",
        'nominator_email' => $email, 'nominator_phone' => '+2348031234567', 'consent' => '1',
        'consent_version' => config('gega.consent_version'),
    ]);
}

it('runs a whole season in order', function () {
    config(['gega.hash_pepper' => str_repeat('p', 40), 'gega.turnstile_secret' => '']);
    Mail::fake();
    $this->seed([PhaseSeeder::class, CategorySeeder::class]);
    $dates = Phase::all()->mapWithKeys(fn ($p) => [$p->key => [
        $p->opens_at ? Carbon::parse($p->opens_at) : null,
        $p->closes_at ? Carbon::parse($p->closes_at) : null,
    ]])->all();
    $admin = User::factory()->create(['role' => 'super_admin']);
    $jurors = [User::factory()->create(['role' => 'chair']), User::factory()->create(['role' => 'juror'])];
    $categories = [1, 2, 21]; // two voting categories and one jury honour

    // Before nominations
    seasonAt($dates, '2027-02-08 23:59:00');
    seasonNominate($this, 1, 1)->assertStatus(403);
    $this->getJson('/api/nominees')->assertExactJson(['data' => []]);

    // Nominations
    seasonAt($dates, '2027-02-09 00:01:00');
    foreach ($categories as $c) {
        foreach (range(1, 4) as $i) {
            seasonNominate($this, $c, $i)->assertCreated();
        }
    }
    seasonNominate($this, 1, 1)->assertStatus(409);

    // Screening
    seasonAt($dates, '2027-02-25 12:00:00');
    seasonNominate($this, 1, 9)->assertStatus(403);
    $this->actingAs($admin);
    foreach ($categories as $c) {
        $rows = Nomination::where('category_id', $c)->orderBy('id')->get();
        $rows->take(3)->each(fn ($n) => Screening::shortlist($n));
        Screening::reject($rows[3], 'Not enough evidence of impact');
        expect($rows[3]->fresh()->status)->toBe(NominationStatus::Rejected);
    }

    // Jury
    seasonAt($dates, '2027-03-05 12:00:00');
    foreach ($categories as $c) {
        foreach ($jurors as $juror) {
            foreach (Jury::shortlisted($c)->values() as $i => $nominee) {
                Jury::rate($juror, $c, $nominee, 5 - $i);
            }
        }
    }
    expect(fn () => Jury::publish(1, Jury::jurorIds(), $jurors[0]))->toThrow(DomainException::class);

    seasonAt($dates, '2027-03-16 12:00:00');
    expect(fn () => Jury::rate($jurors[1], 1, Jury::shortlisted(1)[0], 1))->toThrow(DomainException::class);
    foreach ($categories as $c) {
        Jury::publish($c, Jury::jurorIds(), $jurors[0]);
    }

    // Voting
    seasonAt($dates, '2027-03-20 12:00:00');
    $this->getJson('/api/nominees')->assertJsonCount(2, 'data');
    seasonAs($this, 'v@example.com')->getJson('/api/ballot')->assertOk()->assertJsonCount(2, 'data.categories');
    $first = fn (int $c) => Candidate::where('category_id', $c)->orderBy('id')->value('id');
    foreach (range(1, 10) as $v) {
        foreach ([1, 2] as $c) {
            seasonAs($this, "voter{$v}@example.com")->postJson('/api/votes', ['category_id' => $c, 'candidate_id' => $first($c)])->assertCreated();
        }
    }
    seasonAs($this, 'voter1@example.com')->postJson('/api/votes', ['category_id' => 1, 'candidate_id' => $first(1)])->assertStatus(409);
    expect(fn () => Results::declare($admin->id))->toThrow(DomainException::class);

    // Audit
    seasonAt($dates, '2027-04-10 12:00:00');
    seasonAs($this, 'late@example.com')->postJson('/api/votes', ['category_id' => 1, 'candidate_id' => $first(1)])->assertStatus(403);
    $this->getJson('/api/results')->assertJsonPath('data.status', 'auditing');
    expect(Ballot::verify())->toBe([]);
    Results::declare($admin->id);
    $this->getJson('/api/results')->assertJsonMissingPath('data.winners');

    // Awards night
    Phases::override('results', 'open', 'Awards night', $admin->id);
    Phases::flush();
    $this->getJson('/api/results')->assertJsonPath('data.status', 'published')->assertJsonCount(3, 'data.winners');
});
