<?php

use App\Mail\OtpMail;
use App\Models\OtpCode;
use App\Services\Sms\SmsGateway;
use App\Services\Turnstile;
use App\Support\Contact;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

beforeEach(function () {
    config(['gega.hash_pepper' => str_repeat('p', 40), 'gega.turnstile_secret' => '', 'gega.sms.enabled' => true]);
    Mail::fake();
});

function requestCode(string $contact = 'ada@example.com', string $channel = 'email')
{
    return test()->postJson('/api/verify/request', ['channel' => $channel, 'contact' => $contact, 'turnstile_token' => 'token']);
}

function confirmCode(string $code, string $contact = 'ada@example.com')
{
    return test()->postJson('/api/verify/confirm', ['contact' => $contact, 'code' => $code]);
}

function lastCode(): string
{
    return Mail::sent(OtpMail::class)->last()->code;
}

function wrongCode(string $real): string
{
    return $real === '111111' ? '222222' : '111111';
}

it('sends a code to the address as typed and stores only hashes', function () {
    requestCode('Ada.Obi+x@Gmail.com')->assertOk()->assertJson(['data' => ['cooldown_seconds' => 60]]);

    Mail::assertSent(OtpMail::class, fn ($mail) => $mail->hasTo('Ada.Obi+x@Gmail.com'));
    $row = OtpCode::first();
    expect(OtpCode::count())->toBe(1)
        ->and($row->contact_hash)->toBe(Contact::emailHash('adaobi@gmail.com'))
        ->and($row->code_hash)->not->toContain(lastCode());
});

it('verifies a code once, sets a session with only a hash, and refuses reuse', function () {
    requestCode();
    $code = lastCode();

    confirmCode($code)->assertOk()->assertJson(['data' => ['verified' => true]])
        ->assertSessionHas('verified.contact_hash', Contact::emailHash('ada@example.com'))
        ->assertSessionMissing('verified.contact');

    confirmCode($code)->assertStatus(422)->assertJson(['message' => 'code_expired']);
});

it('counts wrong attempts, locks after five, and keeps the lock against new codes', function () {
    requestCode();
    $code = lastCode();

    foreach ([1, 2, 3, 4] as $attempt) {
        confirmCode(wrongCode($code))->assertStatus(422)
            ->assertJson(['message' => 'code_invalid'])
            ->assertJsonPath('errors.attempts_left', 5 - $attempt);
    }
    confirmCode(wrongCode($code))->assertStatus(429)->assertJson(['message' => 'too_many_attempts']);
    confirmCode($code)->assertStatus(429);

    $this->travel(61)->seconds();
    requestCode()->assertStatus(429)->assertJson(['message' => 'too_many_attempts']);
});

it('lets a locked contact try again after the lock ends', function () {
    requestCode();
    foreach (range(1, 5) as $i) {
        confirmCode(wrongCode(lastCode()));
    }
    $this->travel(16)->minutes();

    requestCode()->assertOk();
    confirmCode(lastCode())->assertOk();
});

it('expires a code after ten minutes', function () {
    requestCode();
    $code = lastCode();
    $this->travel(11)->minutes();

    confirmCode($code)->assertStatus(422)->assertJson(['message' => 'code_expired']);
});

it('enforces the 60 second resend cooldown', function () {
    requestCode()->assertOk();
    requestCode()->assertStatus(429);

    $this->travel(61)->seconds();
    requestCode()->assertOk();
});

it('allows five codes an hour per contact', function () {
    foreach (range(1, 5) as $i) {
        requestCode()->assertOk();
        $this->travel(61)->seconds();
    }

    requestCode()->assertStatus(429)->assertJson(['message' => 'too_many_requests']);
});

it('checks the security token on the server before sending anything', function () {
    config(['gega.turnstile_secret' => 'secret']);

    Http::fake(['challenges.cloudflare.com/*' => Http::sequence()
        ->push(['success' => false])
        ->push(['success' => true])]);

    requestCode()->assertStatus(422)->assertJson(['message' => 'security_check_failed']);
    Mail::assertNothingSent();

    requestCode()->assertOk();
});

it('fails closed in production when the security check is not configured', function () {
    expect(app(Turnstile::class)->passes('token', '203.0.113.5'))->toBeTrue(); // testing may skip the check

    app()->detectEnvironment(fn () => 'production');

    expect(app(Turnstile::class)->passes('token', '203.0.113.5'))->toBeFalse();
});

it('rejects disposable and invalid email addresses', function (string $contact) {
    requestCode($contact)->assertStatus(422)->assertJson(['message' => 'invalid_contact']);
    Mail::assertNothingSent();
})->with(['x@mailinator.com', 'not-an-email', "ada@example.com\nBcc: x@y.com"]);

it('sends SMS through the gateway in the short format', function () {
    $gateway = new class implements SmsGateway
    {
        public array $sent = [];

        public function send(string $to, string $message): bool
        {
            $this->sent[] = [$to, $message];

            return true;
        }
    };
    app()->instance(SmsGateway::class, $gateway);

    requestCode('0803 123 4567', 'sms')->assertOk();

    expect($gateway->sent[0][0])->toBe('+2348031234567')
        ->and($gateway->sent[0][1])->toStartWith('GEGA 2027 code: ')
        ->and(strlen($gateway->sent[0][1]))->toBeLessThan(160);
});

it('removes the code and reports a clean error when SMS cannot be sent', function () {
    app()->instance(SmsGateway::class, new class implements SmsGateway
    {
        public function send(string $to, string $message): bool
        {
            return false;
        }
    });

    requestCode('08031234567', 'sms')->assertStatus(503);
    expect(OtpCode::count())->toBe(0);
});