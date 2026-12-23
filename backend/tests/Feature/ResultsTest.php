<?php

use App\Models\Candidate;
use App\Models\Nominee;
use App\Models\Phase;
use App\Models\User;
use App\Support\Ballot;
use App\Support\Phases;
use App\Support\Results;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

function resultsPhase(string $key, ?string $override): void
{
    Phase::updateOrCreate(['key' => $key], ['opens_at' => now()->subDays(2), 'closes_at' => now()->addDay(), 'manual_override' => $override]);
    Phases::flush();
}

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40)]);
    $this->seed(CategorySeeder::class);
    resultsPhase('voting', 'open');
    $make = fn (int $category, bool $published) => Candidate::create(['category_id' => $category, 'is_published' => $published,
        'nominee_id' => Nominee::create(['name' => "Winner {$category}".uniqid(), 'role' => 'x'])->id]);
    $this->a = $make(1, true);
    $this->b = $make(1, true);
    $this->jury = $make(21, false);
    $this->admin = User::factory()->create(['role' => 'super_admin']);
});

function ballot(Candidate $c, string $who): void
{
    Ballot::cast(hash('sha256', $who), 'email', null, $c->category_id, $c->id);
}

it('declares only after voting closes, and stays hidden until the results phase opens', function () {
    ballot($this->a, 'x');
    expect(fn () => Results::declare($this->admin->id))->toThrow(DomainException::class);

    resultsPhase('voting', 'closed');
    expect(Results::declare($this->admin->id))->not->toContain('Commissioner');
    $this->getJson('/api/results')->assertJsonMissingPath('data.winners');

    resultsPhase('results', 'open');
    $this->getJson('/api/results')->assertJsonPath('data.status', 'published')->assertJsonCount(2, 'data.winners');
});

it('leaves a tie to the super admin', function () {
    ballot($this->a, 'x');
    ballot($this->b, 'y');
    resultsPhase('voting', 'closed');

    expect(Results::declare($this->admin->id))->toContain('Commissioner');
    Results::breakTie($this->b, 'Agreed with audit partners', $this->admin->id);
    expect(Results::declare($this->admin->id))->not->toContain('Commissioner');
});

it('shows the tallies screen to the super admin', function () {
    $this->actingAs($this->admin)->get('/admin/tallies')->assertOk();
});
