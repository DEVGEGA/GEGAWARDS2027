<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Throwable;

class Turnstile
{
    // Fails closed: if the check cannot be completed, the answer is no.
    // Only local and testing may run without a secret. Production never does.
    public function passes(?string $token, ?string $ip): bool
    {
        $secret = (string) config('gega.turnstile_secret');
        if ($secret === '') {
            return app()->environment(['local', 'testing']);
        }
        if (! is_string($token) || $token === '' || strlen($token) > 2048) {
            return false;
        }

        try {
            $response = Http::asForm()->timeout(5)->post('https://challenges.cloudflare.com/turnstile/v0/siteverify', [
                'secret' => $secret,
                'response' => $token,
                'remoteip' => $ip,
            ]);

            return $response->ok() && $response->json('success') === true;
        } catch (Throwable) {
            return false;
        }
    }
}