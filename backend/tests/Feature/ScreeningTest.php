<?php

use App\Enums\NominationStatus;
use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\Nomination;
use App\Models\Nominator;
use App\Models\Nominee;
use App\Models\User;
use App\Support\Contact;
use App\Support\Screening;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40)]);
    $this->seed(CategorySeeder::class);
});

function screenMake(int $categoryId, ?Nominee $nominee = null): Nomination
{
    static $n = 0;
    $n++;
    $email = "screen{$n}@example.com";
    $nominator = Nominator::create(['name' => "Nominator {$n}", 'email' => $email, 'email_hash' => Contact::emailHash($email)]);
    $nominee ??= Nominee::create(['name' => "Person {$n}", 'role' => 'Founder']);

    return Nomination::create([
        'reference' => sprintf('GEGA-27-T%04d', $n),
        'category_id' => $categoryId,
        'nominator_id' => $nominator->id,
        'nominee_id' => $nominee->id,
        'reasons' => str_repeat('x', 60),
        'consent_version' => '1.0',
        'consent_at' => now(),
        'submitted_at' => now(),
    ]);
}

it('shortlists, and audits who did it', function () {
    $screener = User::factory()->create(['role' => Role::Screener]);
    $this->actingAs($screener);
    $nomination = screenMake(1);

    Screening::shortlist($nomination);

    expect($nomination->fresh()->status)->toBe(NominationStatus::Shortlisted);
    $log = AuditLog::where('action', 'Nomination.updated')->latest('id')->first();
    expect($log->actor_id)->toBe($screener->id)->and($log->payload['new']['status'])->toBe('shortlisted');
});

it('stops at seven shortlisted nominees in a voting category', function () {
    foreach (range(1, 7) as $i) {
        Screening::shortlist(screenMake(1));
    }
    $eighth = screenMake(1);

    expect(fn () => Screening::shortlist($eighth))->toThrow(DomainException::class);
    expect($eighth->fresh()->status)->toBe(NominationStatus::Received);
});

it('counts one person nominated twice as a single slot', function () {
    $person = Nominee::create(['name' => 'Same Person', 'role' => 'Founder']);
    Screening::shortlist(screenMake(1, $person));
    Screening::shortlist(screenMake(1, $person));
    foreach (range(1, 6) as $i) {
        Screening::shortlist(screenMake(1));
    }

    expect(Nomination::where('category_id', 1)->where('status', 'shortlisted')->count())->toBe(8);
});

it('puts no limit on the jury honours', function () {
    foreach (range(1, 9) as $i) {
        Screening::shortlist(screenMake(21));
    }

    expect(Nomination::where('category_id', 21)->where('status', 'shortlisted')->count())->toBe(9);
});

it('refuses a rejection without a proper reason, and keeps the reason when given', function () {
    $nomination = screenMake(1);

    expect(fn () => Screening::reject($nomination, 'no'))->toThrow(DomainException::class);
    expect($nomination->fresh()->status)->toBe(NominationStatus::Received);

    Screening::reject($nomination, 'Outside the eligibility period');
    expect($nomination->fresh()->status)->toBe(NominationStatus::Rejected)
        ->and($nomination->fresh()->rejection_reason)->toBe('Outside the eligibility period');

    Screening::reopen($nomination);
    expect($nomination->fresh()->status)->toBe(NominationStatus::Received)->and($nomination->fresh()->rejection_reason)->toBeNull();
});

it('merges duplicates without deleting anything', function () {
    $keep = Nominee::create(['name' => 'Ade Bello', 'role' => 'Founder']);
    $dupe = Nominee::create(['name' => 'Chief Ade Bello', 'role' => 'CEO']);
    $first = screenMake(1, $keep);
    $second = screenMake(2, $dupe);

    expect(Screening::merge($dupe, $keep))->toBe(1);

    expect($second->fresh()->nominee_id)->toBe($keep->id)
        ->and($first->fresh()->nominee_id)->toBe($keep->id)
        ->and($dupe->fresh()->merged_into_id)->toBe($keep->id)
        ->and(Nominee::count())->toBe(2)
        ->and(AuditLog::where('action', 'nominee.merged')->count())->toBe(1);
});

it('refuses silly merges', function () {
    $a = Nominee::create(['name' => 'A Person', 'role' => 'x']);
    $b = Nominee::create(['name' => 'B Person', 'role' => 'x']);
    $c = Nominee::create(['name' => 'C Person', 'role' => 'x']);
    Screening::merge($b, $a);

    expect(fn () => Screening::merge($a, $a))->toThrow(DomainException::class);
    expect(fn () => Screening::merge($b, $c))->toThrow(DomainException::class);
    expect(fn () => Screening::merge($c, $b))->toThrow(DomainException::class);
});

it('lets super admins and screeners act, viewers only look, and nobody delete', function () {
    $nomination = screenMake(1);
    $admin = User::factory()->create(['role' => Role::SuperAdmin]);
    $screener = User::factory()->create(['role' => Role::Screener]);
    $viewer = User::factory()->create(['role' => Role::Viewer]);

    expect($admin->can('update', $nomination))->toBeTrue()
        ->and($screener->can('update', $nomination))->toBeTrue()
        ->and($viewer->can('update', $nomination))->toBeFalse()
        ->and($viewer->can('view', $nomination))->toBeTrue()
        ->and($admin->can('delete', $nomination))->toBeFalse();
});

it('shows the nominations and shortlist screens to every staff role', function (Role $role) {
    screenMake(1);
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)->get('/admin/nominations')->assertOk();
    $this->actingAs($user)->get('/admin/shortlist')->assertOk();
})->with([Role::SuperAdmin, Role::Screener, Role::Viewer]);