<?php

use App\Enums\Role;
use App\Mail\ContactReceived;
use App\Models\Candidate;
use App\Models\ContactMessage;
use App\Models\NewsPost;
use App\Models\Nominee;
use App\Models\Phase;
use App\Models\User;
use App\Services\Turnstile;
use App\Support\Phases;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40), 'gega.turnstile_secret' => '']);
    Mail::fake();
    Phases::flush();
});

function contactBody(array $over = []): array
{
    return array_merge([
        'name' => 'Ada Obi',
        'email' => 'ada@example.com',
        'subject' => 'Voting',
        'message' => 'How do I vote?',
        'turnstile_token' => 'token',
    ], $over);
}

it('lists only published news, newest first, and 404s on drafts', function () {
    NewsPost::create(['title' => 'Older', 'body' => 'a', 'published_at' => now()->subDays(2)]);
    NewsPost::create(['title' => 'Newer', 'body' => 'b', 'published_at' => now()->subDay()]);
    NewsPost::create(['title' => 'Scheduled', 'body' => 'c', 'published_at' => now()->addDay()]);
    NewsPost::create(['title' => 'Draft', 'body' => 'd']);

    $list = $this->getJson('/api/news')->assertOk()->json('data');
    expect(collect($list)->pluck('title')->all())->toBe(['Newer', 'Older'])
        ->and($list[0]['slug'])->toBe('newer');

    $this->getJson('/api/news/newer')->assertOk()->assertJsonPath('data.body', 'b');
    $this->getJson('/api/news/draft')->assertStatus(404);
    $this->getJson('/api/news/scheduled')->assertStatus(404);
});

it('makes unique slugs from titles', function () {
    $a = NewsPost::create(['title' => 'Same Title', 'body' => 'x']);
    $b = NewsPost::create(['title' => 'Same Title', 'body' => 'y']);

    expect($a->slug)->toBe('same-title')->and($b->slug)->toBe('same-title-2');
});

it('shows no nominees before voting opens', function () {
    Phase::create(['key' => 'voting', 'opens_at' => now()->addDay(), 'closes_at' => now()->addDays(5)]);

    $this->getJson('/api/nominees')->assertOk()->assertExactJson(['data' => []]);
});

it('shows only published finalists once voting is open', function () {
    $this->seed(CategorySeeder::class);
    Phase::create(['key' => 'voting', 'opens_at' => now()->subDay(), 'closes_at' => now()->addDays(5)]);
    $shown = Nominee::create(['name' => 'Ada Obi', 'role' => 'Founder']);
    $hidden = Nominee::create(['name' => 'Hidden Person', 'role' => 'Founder']);
    Candidate::create(['category_id' => 1, 'nominee_id' => $shown->id, 'organisation' => 'Obi Ltd', 'citation' => 'Built schools.', 'is_published' => true]);
    Candidate::create(['category_id' => 1, 'nominee_id' => $hidden->id, 'is_published' => false]);

    $data = $this->getJson('/api/nominees')->assertOk()->json('data');

    expect($data)->toHaveCount(1)
        ->and($data[0]['name'])->toBe('Commissioner')
        ->and($data[0]['finalists'])->toHaveCount(1)
        ->and($data[0]['finalists'][0])->toMatchArray(['name' => 'Ada Obi', 'organisation' => 'Obi Ltd']);
});

it('never publishes results yet', function () {
    $this->getJson('/api/results')->assertOk()->assertExactJson(['data' => ['status' => 'locked']]);

    Phase::create(['key' => 'audit', 'opens_at' => now()->subDay(), 'closes_at' => now()->addDay()]);
    $this->getJson('/api/results')->assertOk()->assertExactJson(['data' => ['status' => 'auditing']]);
});

it('stores a contact message encrypted and queues the notification', function () {
    $this->postJson('/api/contact', contactBody())->assertCreated()->assertJson(['data' => ['received' => true]]);

    expect(ContactMessage::count())->toBe(1)
        ->and(DB::table('contact_messages')->value('email'))->not->toContain('ada@example.com')
        ->and(ContactMessage::first()->email)->toBe('ada@example.com');
    Mail::assertQueued(ContactReceived::class, fn ($m) => $m->hasTo('hello@thegegawards.com') && $m->topic === 'Voting');
});

it('rejects bad contact submissions', function (array $change, string $field) {
    $this->postJson('/api/contact', contactBody($change))->assertStatus(422)->assertJsonValidationErrors($field);

    expect(ContactMessage::count())->toBe(0);
    Mail::assertNothingQueued();
})->with([
    'bad email' => [['email' => 'nope'], 'email'],
    'unknown subject' => [['subject' => 'Spam'], 'subject'],
    'empty message' => [['message' => ''], 'message'],
    'long message' => [['message' => str_repeat('x', 2001)], 'message'],
]);

it('limits contact messages to five an hour per address', function () {
    foreach (range(1, 5) as $i) {
        $this->postJson('/api/contact', contactBody())->assertCreated();
    }

    $this->postJson('/api/contact', contactBody())->assertStatus(429)->assertJson(['message' => 'too_many_requests']);
    expect(ContactMessage::count())->toBe(5);
});

it('checks the security token before storing anything', function () {
    config(['gega.turnstile_secret' => 'secret']);
    Http::fake(['challenges.cloudflare.com/*' => Http::response(['success' => false])]);

    $this->postJson('/api/contact', contactBody())->assertStatus(422)->assertJson(['message' => 'security_check_failed']);
    expect(ContactMessage::count())->toBe(0);
});

it('lets staff read the new screens according to role', function () {
    $admin = User::factory()->create(['role' => Role::SuperAdmin]);
    $viewer = User::factory()->create(['role' => Role::Viewer]);

    $this->actingAs($admin)->get('/admin/news-posts')->assertOk();
    $this->actingAs($admin)->get('/admin/contact-messages')->assertOk();
    $this->actingAs($viewer)->get('/admin/news-posts')->assertOk();
    $this->actingAs($viewer)->get('/admin/contact-messages')->assertForbidden();
    expect($viewer->can('create', NewsPost::class))->toBeFalse()
        ->and($admin->can('delete', new NewsPost))->toBeFalse();
});