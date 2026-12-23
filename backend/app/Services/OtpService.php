<?php

namespace App\Services;

use App\Mail\OtpMail;
use App\Models\OtpCode;
use App\Services\Sms\SmsGateway;
use App\Support\ApiError;
use App\Support\Contact;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Throwable;

class OtpService
{
    public const COOLDOWN_SECONDS = 60;
    public const MAX_ATTEMPTS = 5;
    public const LOCK_MINUTES = 15;
    public const TTL_MINUTES = 10;
    public const SENDS_PER_HOUR = 5;

    public function __construct(private SmsGateway $sms)
    {
    }

    // Sends a code and returns the resend cooldown in seconds. Never logs a code or a contact.
    public function send(string $channel, string $raw, ?string $ip): int
    {
        [$normalised, $deliverTo] = $this->prepare($channel, $raw);
        $hash = Contact::hash($normalised);

        $row = OtpCode::where('contact_hash', $hash)->first();
        if ($row?->locked_until?->isFuture()) {
            throw new ApiError(429, 'too_many_attempts');
        }
        if ($row && $row->last_sent_at->gt(now()->subSeconds(self::COOLDOWN_SECONDS))) {
            throw new ApiError(429, 'resend_too_soon');
        }

        $contactKey = 'otp-contact:'.$hash;
        $ipKey = 'otp-ip:'.Contact::hash((string) $ip);
        if (RateLimiter::tooManyAttempts($contactKey, self::SENDS_PER_HOUR)
            || RateLimiter::tooManyAttempts($ipKey, (int) config('gega.otp_ip_per_hour'))) {
            throw new ApiError(429, 'too_many_requests');
        }
        RateLimiter::hit($contactKey, 3600);
        RateLimiter::hit($ipKey, 3600);

        // Load testing only: a fixed code for addresses that cannot exist, and only where the
        // time machine is on (staging). Production keeps it off.
        $loadTest = config('gega.time_machine_enabled') && config('loadtest.code')
            && str_ends_with($normalised, '@loadtest.example');
        $code = $loadTest ? (string) config('loadtest.code')
            : str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        $saved = OtpCode::updateOrCreate(['contact_hash' => $hash], [
            'code_hash' => $this->codeHash($code, $hash),
            'channel' => $channel,
            'expires_at' => now()->addMinutes(self::TTL_MINUTES),
            'attempts' => 0,
            'last_sent_at' => now(),
            'locked_until' => null,
            'ip_hash' => $ip ? Contact::hash($ip) : null,
        ]);

        try {
            if (! $loadTest) {
                $this->deliver($channel, $deliverTo, $code);
            }
        } catch (ApiError $e) {
            $saved->delete();
            throw $e;
        } catch (Throwable $e) {
            Log::error('OTP delivery failed', ['channel' => $channel, 'error' => class_basename($e)]);
            $saved->delete();
            throw new ApiError(503, 'delivery_failed');
        }

        return self::COOLDOWN_SECONDS;
    }

    // Checks a code. On success the code is used up and the verified contact is returned.
    public function confirm(string $raw, string $code): array
    {
        $channel = str_contains($raw, '@') ? 'email' : 'sms';
        [$normalised] = $this->prepare($channel, $raw);
        $hash = Contact::hash($normalised);

        // Outcomes are decided inside the transaction and thrown outside it,
        // so a failed attempt is still counted.
        $result = DB::transaction(function () use ($hash, $code) {
            $row = OtpCode::where('contact_hash', $hash)->lockForUpdate()->first();
            if (! $row) {
                return ['expired'];
            }
            if ($row->locked_until?->isFuture()) {
                return ['locked'];
            }
            if ($row->locked_until || $row->expires_at->isPast()) {
                return ['expired'];
            }
            if (hash_equals($row->code_hash, $this->codeHash($code, $hash))) {
                $row->delete();

                return ['ok', $row->channel];
            }
            $row->attempts++;
            if ($row->attempts >= self::MAX_ATTEMPTS) {
                $row->locked_until = now()->addMinutes(self::LOCK_MINUTES);
            }
            $row->save();

            return $row->locked_until ? ['locked'] : ['wrong', self::MAX_ATTEMPTS - $row->attempts];
        });

        return match ($result[0]) {
            'ok' => ['channel' => $result[1], 'contact_hash' => $hash],
            'locked' => throw new ApiError(429, 'too_many_attempts'),
            'wrong' => throw new ApiError(422, 'code_invalid', ['attempts_left' => $result[1]]),
            default => throw new ApiError(422, 'code_expired'),
        };
    }

    // Returns [normalised contact for identity, address to deliver to].
    private function prepare(string $channel, string $raw): array
    {
        if ($channel === 'email') {
            $typed = trim($raw);
            $normalised = Contact::email($typed);
            if (strlen($typed) > 254 || ! filter_var($typed, FILTER_VALIDATE_EMAIL)) {
                throw new ApiError(422, 'invalid_contact', ['contact' => ['Enter a valid email address.']]);
            }
            $domain = substr(strrchr($normalised, '@'), 1);
            if (in_array($domain, config('disposable.domains', []), true)) {
                throw new ApiError(422, 'invalid_contact', ['contact' => ['Please use a permanent email address.']]);
            }

            return [$normalised, $typed];
        }

        $phone = Contact::phone($raw);
        if (! $phone) {
            throw new ApiError(422, 'invalid_contact', ['contact' => ['Enter a valid Nigerian mobile number.']]);
        }

        return [$phone, $phone];
    }

    private function deliver(string $channel, string $to, string $code): void
    {
        if ($channel === 'email') {
            Mail::to($to)->send(new OtpMail($code));

            return;
        }
        if (! $this->sms->send($to, "GEGA 2027 code: {$code}. Valid for 10 minutes. Do not share it.")) {
            throw new ApiError(503, 'sms_unavailable');
        }
    }

    // Keyed hash of the code, tied to the contact. Compare only with hash_equals.
    private function codeHash(string $code, string $contactHash): string
    {
        return Contact::hash($contactHash.':'.$code);
    }
}
