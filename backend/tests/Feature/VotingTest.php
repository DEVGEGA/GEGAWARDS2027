<?php

use App\Models\Candidate;
use App\Models\Nominee;
use App\Models\Phase;
use App\Models\User;
use App\Support\Ballot;
use App\Support\Phases;
use Database\Seeders\CategorySeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40)]);
    $this->seed(CategorySeeder::class);
    Phase::create(['key' => 'voting', 'opens_at' => now()->subDay(), 'closes_at' => now()->addDay()]);
    Phases::flush();
    $this->finalists = collect(range(1, 3))->map(fn ($i) => Candidate::create(['category_id' => 1, 'is_published' => true,
        'nominee_id' => Nominee::create(['name' => "Finalist {$i}", 'role' => 'x'])->id])->id)->all();
});

function asVoter($test, string $who)
{
    return $test->withSession(['verified' => ['channel' => 'email', 'contact_hash' => hash('sha256', $who), 'at' => time()]]);
}

function voteFor($test, string $who)
{
    return asVoter($test, $who)->postJson('/api/votes', ['category_id' => 1, 'candidate_id' => $test->finalists[0]]);
}

it('needs a verified session and shows no counts', function () {
    $this->getJson('/api/ballot')->assertStatus(401);

    $data = asVoter($this, 'a')->getJson('/api/ballot')->assertOk()->json('data.categories.0');
    expect($data['voted'])->toBeFalse()->and($data['finalists'])->toHaveCount(3)->and($data['finalists'][0])->not->toHaveKey('votes');
});

it('takes one vote per voter per category and gives a ballot reference', function () {
    voteFor($this, 'a')->assertCreated();
    voteFor($this, 'a')->assertStatus(409);
    voteFor($this, 'b')->assertCreated();

    asVoter($this, 'a')->getJson('/api/ballot')->assertJsonPath('data.categories.0.voted', true);
    expect(asVoter($this, 'a')->getJson('/api/ballot/summary')->json('data.reference'))->toStartWith('GEGA-V-27-');
    expect(Ballot::tally())->toBe([$this->finalists[0] => 2]);
});

it('refuses a wrong finalist, and any vote once closed', function () {
    asVoter($this, 'a')->postJson('/api/votes', ['category_id' => 2, 'candidate_id' => $this->finalists[0]])->assertStatus(422);

    Phase::where('key', 'voting')->update(['closes_at' => now()->subMinute()]);
    Phases::flush();
    voteFor($this, 'a')->assertStatus(403)->assertJson(['message' => 'voting_closed']);
});

it('refuses changes to a vote and detects a forged one', function () {
    voteFor($this, 'a')->assertCreated();
    $this->artisan('gega:seal')->assertSuccessful();
    $this->artisan('gega:verify')->assertSuccessful();
    expect(fn () => DB::table('votes')->update(['candidate_id' => $this->finalists[1]]))->toThrow(QueryException::class);

    $forged = (array) DB::table('votes')->first();
    unset($forged['id']);
    DB::table('votes')->insert(array_merge($forged, ['voter_hash' => str_repeat('f', 64), 'hash' => str_repeat('e', 64)]));
    $this->artisan('gega:verify')->assertFailed();
});

it('holds a burst from one address until the super admin decides', function () {
    config(['voting.flag_voters_per_ip' => 2]);
    foreach (['a', 'b', 'c'] as $who) {
        voteFor($this, $who)->assertCreated();
    }
    expect(Ballot::tally())->toBe([]);

    $admin = User::factory()->create(['role' => 'super_admin']);
    Ballot::review(DB::table('votes')->value('id'), true, 'Checked with the voter', $admin->id);
    expect(Ballot::tally())->toBe([$this->finalists[0] => 1]);
    $this->actingAs($admin)->get('/admin/flagged-votes')->assertOk();
    $this->actingAs($admin)->get('/admin/tallies')->assertOk();
    $this->actingAs(User::factory()->create(['role' => 'screener']))->get('/admin/tallies')->assertForbidden();
});
