<?php

use App\Enums\NominationStatus;
use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Nomination;
use App\Models\Nominator;
use App\Models\Nominee;
use App\Models\User;
use App\Support\Contact;
use Database\Seeders\CategorySeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40)]);
    $this->seed(CategorySeeder::class);
});

function makeNominator(string $email = 'ada@example.com'): Nominator
{
    return Nominator::create(['name' => 'Ada', 'email' => $email, 'email_hash' => Contact::emailHash($email)]);
}

function makeNomination(Nominator $nominator, int $categoryId, ?Nominee $nominee = null, string $reference = 'GEGA-27-AAAAA'): Nomination
{
    $nominee ??= Nominee::create(['name' => 'Chief Test Person', 'role' => 'Founder']);

    return Nomination::create([
        'reference' => $reference,
        'category_id' => $categoryId,
        'nominator_id' => $nominator->id,
        'nominee_id' => $nominee->id,
        'reasons' => str_repeat('x', 60),
        'consent_version' => '1.0',
        'consent_at' => now(),
        'submitted_at' => now(),
    ]);
}

it('seeds the 30 honours in the agreed order', function () {
    expect(Category::count())->toBe(30)
        ->and(Category::voting()->count())->toBe(20)
        ->and(Category::where('kind', 'jury')->count())->toBe(4)
        ->and(Category::where('kind', 'tribute')->count())->toBe(6)
        ->and(Category::nominable()->count())->toBe(24)
        ->and(Category::find(1)->name)->toBe('Commissioner')
        ->and(Category::find(24)->name)->toBe('Person of the Year')
        ->and(Category::find(24)->kind)->toBe('jury');
});

it('blocks a second nomination by the same nominator in the same category', function () {
    $nominator = makeNominator();
    makeNomination($nominator, 1);

    expect(fn () => makeNomination($nominator, 1, null, 'GEGA-27-BBBBB'))->toThrow(QueryException::class);

    makeNomination($nominator, 2, null, 'GEGA-27-CCCCC');
    expect(Nomination::count())->toBe(2);
});

it('lets a nominee nominate themselves', function () {
    $nominator = makeNominator();
    $self = Nominee::create(['name' => 'Ada', 'role' => 'Founder']);

    makeNomination($nominator, 1, $self);
    expect(Nomination::count())->toBe(1);
});

it('keeps references unique', function () {
    makeNomination(makeNominator('one@example.com'), 1);

    expect(fn () => makeNomination(makeNominator('two@example.com'), 1))->toThrow(QueryException::class);
});

it('never deletes nominees, categories or nominators that nominations depend on', function () {
    $nomination = makeNomination(makeNominator(), 1);

    expect(fn () => $nomination->nominee->delete())->toThrow(QueryException::class);
    expect(fn () => $nomination->nominator->delete())->toThrow(QueryException::class);
    expect(fn () => Category::find(1)->delete())->toThrow(QueryException::class);
});

it('stores nominator contacts encrypted', function () {
    makeNominator('secret.person@example.com');

    $raw = DB::table('nominators')->value('email');
    expect($raw)->not->toContain('secret.person')
        ->and(Nominator::first()->email)->toBe('secret.person@example.com');
});

it('normalises nominee names for merge suggestions', function (string $a, string $b) {
    expect(Nominee::normalise($a))->toBe(Nominee::normalise($b));
})->with([
    ['Chief Dr. Ade  Bello', 'ade bello'],
    ['ADE BELLO', 'Ade Bello'],
    ["O'Brien-Smith", 'o brien smith'],
]);

it('audits a status change with the reason, who and when', function () {
    $nomination = makeNomination(makeNominator(), 1);
    $screener = User::factory()->create(['role' => Role::Screener]);
    $this->actingAs($screener);

    $nomination->update(['status' => NominationStatus::Rejected, 'rejection_reason' => 'Outside the eligibility period']);

    $log = AuditLog::where('action', 'Nomination.updated')->latest('id')->first();
    expect($log->actor_id)->toBe($screener->id)
        ->and($log->payload['old']['status'])->toBe('received')
        ->and($log->payload['new']['status'])->toBe('rejected')
        ->and($log->payload['new']['rejection_reason'])->toBe('Outside the eligibility period');
});