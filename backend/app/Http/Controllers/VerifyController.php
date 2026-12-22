<?php

namespace App\Http\Controllers;

use App\Services\OtpService;
use App\Services\Turnstile;
use Illuminate\Http\Request;

class VerifyController extends Controller
{
    // Tells the website which verification channels exist right now.
    public function channels()
    {
        return response()->json(['data' => ['email' => true, 'sms' => (bool) config('gega.sms.enabled')]]);
    }

    public function request(Request $request, Turnstile $turnstile, OtpService $otp)
    {
        $data = $request->validate([
            'channel' => ['required', 'in:email,sms'],
            'contact' => ['required', 'string', 'max:254'],
            'turnstile_token' => ['nullable', 'string', 'max:2048'],
        ]);

        if ($data['channel'] === 'sms' && ! config('gega.sms.enabled')) {
            return response()->json(['message' => 'channel_unavailable', 'errors' => (object) []], 422);
        }

        // The security check comes first, before anything is sent.
        if (! $turnstile->passes($data['turnstile_token'] ?? null, $request->ip())) {
            return response()->json(['message' => 'security_check_failed', 'errors' => (object) []], 422);
        }

        $seconds = $otp->send($data['channel'], $data['contact'], $request->ip());

        return response()->json(['data' => ['cooldown_seconds' => $seconds]]);
    }

    public function confirm(Request $request, OtpService $otp)
    {
        $data = $request->validate([
            'contact' => ['required', 'string', 'max:254'],
            'code' => ['required', 'digits:6'],
        ]);

        $verified = $otp->confirm($data['contact'], $data['code']);

        // A new session id after login-like events stops session fixation.
        // Only a hash of the contact is kept, never the address or number.
        $request->session()->regenerate();
        $request->session()->put('verified', $verified + ['at' => now()->timestamp]);

        return response()->json(['data' => ['verified' => true]]);
    }
}
