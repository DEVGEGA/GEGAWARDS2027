<?php

use App\Models\OtpCode;
use App\Services\Sms\BulkSmsGateway;
use App\Services\Sms\LogSmsGateway;
use App\Services\Sms\SmsGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40), 'gega.turnstile_secret' => '', 'gega.sms.enabled' => false]);
    Cache::flush();
});

function smsOn(int $cap = 500): void
{
    config(['gega.sms' => ['enabled' => true, 'url' => 'https://sms.example.test/send', 'token' => 'tok', 'sender' => 'GEGA', 'daily_cap' => $cap]]);
}

it('reports which channels exist', function () {
    $this->getJson('/api/channels')->assertOk()->assertExactJson(['data' => ['email' => true, 'sms' => false]]);

    smsOn();
    $this->getJson('/api/channels')->assertOk()->assertJsonPath('data.sms', true);
});

it('refuses the SMS channel while it is switched off, and sends nothing', function () {
    Http::fake();

    $this->postJson('/api/verify/request', ['channel' => 'sms', 'contact' => '08031234567', 'turnstile_token' => 't'])
        ->assertStatus(422)->assertJson(['message' => 'channel_unavailable']);

    Http::assertNothingSent();
    expect(OtpCode::count())->toBe(0);
});

it('uses the local stand-in when SMS is off and the real gateway when it is on', function () {
    expect(app(SmsGateway::class))->toBeInstanceOf(LogSmsGateway::class);

    smsOn();
    expect(app(SmsGateway::class))->toBeInstanceOf(BulkSmsGateway::class);
});

it('sends through the provider with the token', function () {
    smsOn();
    Http::fake(['sms.example.test/*' => Http::response(['ok' => true], 200)]);

    $this->postJson('/api/verify/request', ['channel' => 'sms', 'contact' => '0803 123 4567', 'turnstile_token' => 't'])->assertOk();

    Http::assertSent(fn ($r) => $r->hasHeader('Authorization', 'Bearer tok')
        && $r['to'] === '2348031234567'
        && str_starts_with($r['body'], 'GEGA 2027 code: '));
});

it('stops at the daily cap', function () {
    smsOn(2);
    Http::fake(['sms.example.test/*' => Http::response([], 200)]);
    $gateway = new BulkSmsGateway;

    expect($gateway->send('+2348031234567', 'a'))->toBeTrue()
        ->and($gateway->send('+2348031234567', 'b'))->toBeTrue()
        ->and($gateway->send('+2348031234567', 'c'))->toBeFalse();
});

it('reports failure cleanly when the provider is down, and removes the code', function () {
    smsOn();
    Http::fake(['sms.example.test/*' => Http::response([], 500)]);

    $this->postJson('/api/verify/request', ['channel' => 'sms', 'contact' => '08031234567', 'turnstile_token' => 't'])->assertStatus(503);
    expect(OtpCode::count())->toBe(0);
});

it('refuses to send when the settings are incomplete', function () {
    config(['gega.sms' => ['enabled' => true, 'url' => null, 'token' => null, 'sender' => null, 'daily_cap' => 500]]);
    Http::fake();

    expect((new BulkSmsGateway)->send('+2348031234567', 'x'))->toBeFalse();
    Http::assertNothingSent();
});
