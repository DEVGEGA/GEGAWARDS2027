<?php

use App\Mail\NominationReceipt;
use App\Models\Nomination;
use App\Models\Nominator;
use App\Models\Nominee;
use App\Models\Phase;
use App\Support\Contact;
use App\Support\Phases;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40)]);
    Mail::fake();
    $this->seed(CategorySeeder::class);
    Phases::flush();
    Phase::create(['key' => 'nominations', 'opens_at' => now()->subDay(), 'closes_at' => now()->addDay()]);
});

function asVerified(string $email = 'ada@example.com')
{
    return test()->withSession(['verified' => [
        'channel' => 'email',
        'contact_hash' => Contact::emailHash($email),
        'at' => now()->timestamp,
    ]]);
}

function nominationBody(array $over = []): array
{
    return array_merge([
        'category_id' => 1,
        'nominee_name' => 'Chief Test Person',
        'nominee_role' => 'Founder, Test Ltd',
        'reasons' => str_repeat('Built a school that changed lives. ', 3),
        'evidence_links' => ['https://example.com/a'],
        'nominator_name' => 'Ada Obi',
        'nominator_email' => 'ada@example.com',
        'nominator_phone' => '0803 123 4567',
        'consent' => '1',
        'consent_version' => '1.0',
    ], $over);
}

it('stores a nomination, returns a reference and queues the receipt', function () {
    $response = asVerified()->postJson('/api/nominations', nominationBody())->assertCreated();
    $reference = $response->json('data.reference');

    expect($reference)->toMatch('/^GEGA-27-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{5}$/');
    $nomination = Nomination::first();
    expect($nomination->reference)->toBe($reference)
        ->and($nomination->status->value)->toBe('received')
        ->and($nomination->consent_version)->toBe('1.0')
        ->and($nomination->consent_at)->not->toBeNull()
        ->and($nomination->ip_hash)->toHaveLength(64)
        ->and($nomination->evidence_links)->toBe(['https://example.com/a']);
    expect(Nominee::first()->name)->toBe('Chief Test Person');
    expect(Nominator::first()->phone)->toBe('+2348031234567');

    Mail::assertQueued(NominationReceipt::class, fn ($mail) => $mail->hasTo('ada@example.com') && $mail->reference === $reference);
});

it('lets people nominate themselves', function () {
    asVerified()->postJson('/api/nominations', nominationBody(['nominee_name' => 'Ada Obi']))->assertCreated();

    expect(Nomination::count())->toBe(1);
});

it('refuses without a verified session for that exact address', function () {
    $this->postJson('/api/nominations', nominationBody())->assertStatus(401)->assertJson(['message' => 'unverified']);
    asVerified('someone.else@example.com')->postJson('/api/nominations', nominationBody())->assertStatus(401);

    expect(Nomination::count())->toBe(0);
});

it('refuses when the nomination window is closed', function () {
    Phase::where('key', 'nominations')->first()->update(['closes_at' => now()->subMinute()]);

    asVerified()->postJson('/api/nominations', nominationBody())->assertStatus(403)->assertJson(['message' => 'window_closed']);
    expect(Nomination::count())->toBe(0);
});

it('allows one nomination per nominator per category, and reuses the nominator', function () {
    asVerified()->postJson('/api/nominations', nominationBody())->assertCreated();
    asVerified()->postJson('/api/nominations', nominationBody())->assertStatus(409)->assertJson(['message' => 'already_nominated']);
    asVerified()->postJson('/api/nominations', nominationBody(['category_id' => 2]))->assertCreated();

    expect(Nomination::count())->toBe(2)->and(Nominator::count())->toBe(1);
});

it('does not merge nominees when they are submitted', function () {
    asVerified('one@example.com')->postJson('/api/nominations', nominationBody(['nominator_email' => 'one@example.com']))->assertCreated();
    asVerified('two@example.com')->postJson('/api/nominations', nominationBody(['nominator_email' => 'two@example.com']))->assertCreated();

    expect(Nominee::count())->toBe(2)
        ->and(Nominee::pluck('normalized_name')->unique()->all())->toBe(['test person']);
});

it('rejects invalid submissions and stores nothing', function (array $change, string $field) {
    asVerified()->postJson('/api/nominations', nominationBody($change))->assertStatus(422)->assertJsonValidationErrors($field);

    expect(Nomination::count())->toBe(0);
})->with([
    'tribute category' => [['category_id' => 25], 'category_id'],
    'unknown category' => [['category_id' => 999], 'category_id'],
    'short reasons' => [['reasons' => 'Too short'], 'reasons'],
    'http link' => [['evidence_links' => ['http://example.com']], 'evidence_links.0'],
    'four links' => [['evidence_links' => array_fill(0, 4, 'https://example.com')], 'evidence_links'],
    'bad phone' => [['nominator_phone' => '12345'], 'nominator_phone'],
    'no consent' => [['consent' => null], 'consent'],
    'old consent text' => [['consent_version' => '0.9'], 'consent_version'],
    'bad email' => [['nominator_email' => 'nope'], 'nominator_email'],
]);

it('lists the 24 categories and the 30 honours', function () {
    $categories = $this->getJson('/api/categories')->assertOk()->json('data');
    expect($categories)->toHaveCount(24)
        ->and($categories[0])->toMatchArray(['id' => 1, 'name' => 'Commissioner', 'group' => 'Governance & Public Service', 'kind' => 'voting'])
        ->and($categories[23]['kind'])->toBe('jury');

    $honours = $this->getJson('/api/honours')->assertOk()->json('data');
    expect($honours)->toHaveCount(30)->and($honours[29]['group'])->toBe('tribute');
});

it('words the receipt as the client wrote it', function () {
    $text = view('mail.nomination-receipt', [
        'reference' => 'GEGA-27-ABCDE',
        'nominee' => 'Ada Obi',
        'category' => 'Governance & Public Service',
        'submittedAt' => '1 February 2027, 14:32',
    ])->render();

    expect($text)->toContain('Thank you for nominating Ada Obi for Governance & Public Service.')
        ->toContain('Reference: GEGA-27-ABCDE.')
        ->toContain('Nominations cannot be edited after submission.')
        ->toContain('hello@thegegawards.com');
});