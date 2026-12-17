<?php

use App\Models\AuditLog;
use App\Models\Phase;
use App\Support\Phases;
use Carbon\Carbon;
use Database\Seeders\PhaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;

uses(RefreshDatabase::class);

beforeEach(function () {
    Phases::flush();
    // Voting: 17 March 00:00 Lagos until 9 April 00:00 Lagos, stored as UTC.
    Phase::create(['key' => 'voting', 'opens_at' => '2027-03-16 23:00:00', 'closes_at' => '2027-04-08 23:00:00']);
});

afterEach(fn () => Carbon::setTestNow());

it('computes the state at every boundary', function (string $at, string $expected) {
    Carbon::setTestNow(Carbon::parse($at, 'UTC'));
    expect(Phases::state('voting'))->toBe($expected);
})->with([
    'one second before open' => ['2027-03-16 22:59:59', 'upcoming'],
    'exactly at open' => ['2027-03-16 23:00:00', 'open'],
    'one second before close' => ['2027-04-08 22:59:59', 'open'],
    'exactly at close' => ['2027-04-08 23:00:00', 'closed'],
    'after close' => ['2027-04-09 12:00:00', 'closed'],
]);

it('fails closed when a phase row is missing', function () {
    expect(Phases::state('jury'))->toBe('closed');
});

it('logs an override and lets it beat the clock', function () {
    Carbon::setTestNow('2027-03-10 12:00:00');
    expect(Phases::state('voting'))->toBe('upcoming');

    Phases::override('voting', 'open', 'Approved by GEGA for a test');

    expect(Phases::state('voting'))->toBe('open');
    expect(AuditLog::where('action', 'phase.override')->count())->toBe(1);
});

it('refuses an override without a reason', function () {
    Phases::override('voting', 'open', '  ');
})->throws(InvalidArgumentException::class);

it('never lets the audit log be changed or deleted', function () {
    Phases::override('voting', 'closed', 'Test');
    AuditLog::first()->delete();
})->throws(LogicException::class);

it('blocks writes outside the window with the codes the frontend expects', function () {
    Route::middleware('phase:voting')->post('/_probe', fn () => response()->json(['ok' => true]));

    Carbon::setTestNow('2027-03-10 12:00:00');
    $this->postJson('/_probe')->assertForbidden()->assertJson(['message' => 'voting_closed']);

    Carbon::setTestNow('2027-03-20 12:00:00');
    $this->postJson('/_probe')->assertOk();
});

it('serves all seven phases in Lagos time', function () {
    $this->seed(PhaseSeeder::class);

    $data = $this->getJson('/api/phases')->assertOk()->json('data');

    expect(collect($data)->pluck('key')->all())->toBe(Phases::KEYS);
    expect(collect($data)->firstWhere('key', 'voting')['opens_at'])->toBe('2027-03-17T00:00:00+01:00');
    expect(collect($data)->firstWhere('key', 'results')['opens_at'])->toBeNull();
});

it('hides the time machine unless it is enabled and the key matches', function () {
    $this->postJson('/_time-machine', ['at' => '2027-03-20T12:00:00+01:00'])->assertNotFound();

    config(['gega.time_machine_enabled' => true, 'gega.time_machine_key' => 'secret-key']);
    $this->postJson('/_time-machine', ['at' => '2027-03-20T12:00:00+01:00'])->assertNotFound();
    $this->postJson('/_time-machine', ['at' => '2027-03-20T12:00:00+01:00'], ['X-Time-Machine-Key' => 'wrong'])
        ->assertNotFound();
});

it('moves the clock for everyone once the right key is used', function () {
    config(['gega.time_machine_enabled' => true, 'gega.time_machine_key' => 'secret-key']);

    $this->postJson('/_time-machine', ['at' => '2027-03-20T12:00:00+01:00'], ['X-Time-Machine-Key' => 'secret-key'])
        ->assertOk();

    $voting = collect($this->getJson('/api/phases')->json('data'))->firstWhere('key', 'voting');
    expect($voting['state'])->toBe('open');
});