<?php

namespace App\Http\Controllers;

use App\Mail\ContactReceived;
use App\Models\ContactMessage;
use App\Services\Turnstile;
use App\Support\ApiError;
use App\Support\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;

class ContactController extends Controller
{
    public const PER_HOUR = 5;

    public function store(Request $request, Turnstile $turnstile)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'email', 'max:150'],
            'subject' => ['required', 'in:Nominations,Voting,Partnerships,Media,Other'],
            'message' => ['required', 'string', 'min:2', 'max:2000'],
            'turnstile_token' => ['nullable', 'string', 'max:2048'],
        ]);

        if (! $turnstile->passes($data['turnstile_token'] ?? null, $request->ip())) {
            return response()->json(['message' => 'security_check_failed', 'errors' => (object) []], 422);
        }

        $key = 'contact-ip:'.Contact::hash((string) $request->ip());
        if (RateLimiter::tooManyAttempts($key, self::PER_HOUR)) {
            throw new ApiError(429, 'too_many_requests');
        }
        RateLimiter::hit($key, 3600);

        $name = trim(preg_replace('/[\r\n\t]+/', ' ', $data['name']));
        $saved = ContactMessage::create([
            'name' => $name,
            'email' => trim($data['email']),
            'subject' => $data['subject'],
            'message' => trim($data['message']),
            'ip_hash' => $request->ip() ? Contact::hash($request->ip()) : null,
        ]);

        Mail::to(config('gega.contact_to'))->queue(
            new ContactReceived($name, $saved->email, $saved->subject, $saved->message)
        );

        return response()->json(['data' => ['received' => true]], 201);
    }
}