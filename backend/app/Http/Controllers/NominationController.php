<?php

namespace App\Http\Controllers;

use App\Mail\NominationReceipt;
use App\Models\Category;
use App\Models\Nomination;
use App\Models\Nominator;
use App\Models\Nominee;
use App\Support\ApiError;
use App\Support\Contact;
use App\Support\Phases;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use RuntimeException;

class NominationController extends Controller
{
    // No 0, O, 1, I or L, so a reference is easy to read out over the phone.
    private const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

    public function store(Request $request)
    {
        // The route middleware has already checked the window. Checked again here (R3).
        if (Phases::state('nominations') !== 'open') {
            throw new ApiError(403, 'window_closed');
        }

        $data = $request->validate([
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')->whereIn('kind', ['voting', 'jury'])],
            'nominee_name' => ['required', 'string', 'min:2', 'max:160'],
            'nominee_role' => ['required', 'string', 'min:2', 'max:160'],
            'nominee_contact' => ['nullable', 'string', 'max:255'],
            'reasons' => ['required', 'string', 'min:50', 'max:1500'],
            'evidence_links' => ['nullable', 'array', 'max:3'],
            'evidence_links.*' => ['nullable', 'string', 'max:500', 'url:https'],
            'nominator_name' => ['required', 'string', 'min:2', 'max:120'],
            'nominator_email' => ['required', 'email', 'max:254'],
            'nominator_phone' => ['required', 'string', 'max:30', function ($attribute, $value, $fail) {
                if (! Contact::phone($value)) {
                    $fail('Enter a valid Nigerian mobile number.');
                }
            }],
            'consent' => ['required', 'accepted'],
            'consent_version' => ['required', Rule::in([config('gega.consent_version')])],
        ]);

        $emailHash = Contact::emailHash($data['nominator_email']);
        $this->requireVerified($request, $emailHash);

        $category = Category::nominable()->findOrFail($data['category_id']);
        $nominator = $this->nominator($emailHash, $data);

        if (Nomination::where('nominator_id', $nominator->id)->where('category_id', $category->id)->exists()) {
            throw new ApiError(409, 'already_nominated');
        }

        $nomination = $this->create($request, $data, $nominator, $category);

        $submitted = $nomination->submitted_at->clone()->setTimezone('Africa/Lagos')->format('j F Y, H:i');
        Mail::to(trim($data['nominator_email']))->queue(
            new NominationReceipt($nomination->reference, trim($data['nominee_name']), $category->name, $submitted)
        );

        return response()->json(['data' => ['reference' => $nomination->reference]], 201);
    }

    // The session must hold a recent email verification for this exact address.
    private function requireVerified(Request $request, string $emailHash): void
    {
        $verified = $request->session()->get('verified');

        $ok = is_array($verified)
            && ($verified['channel'] ?? null) === 'email'
            && hash_equals((string) ($verified['contact_hash'] ?? ''), $emailHash)
            && now()->timestamp - (int) ($verified['at'] ?? 0) <= 7200;

        if (! $ok) {
            throw new ApiError(401, 'unverified');
        }
    }

    private function nominator(string $emailHash, array $data): Nominator
    {
        $phone = Contact::phone($data['nominator_phone']);
        $attributes = [
            'name' => trim($data['nominator_name']),
            'email' => trim($data['nominator_email']),
            'phone' => $phone,
            'phone_hash' => $phone ? Contact::hash($phone) : null,
        ];

        try {
            return Nominator::updateOrCreate(['email_hash' => $emailHash], $attributes);
        } catch (UniqueConstraintViolationException) {
            return Nominator::where('email_hash', $emailHash)->firstOrFail();
        }
    }

    // One transaction. If a unique index fires, it is either this nominator and category (a replay or a race)
    // or, very rarely, a reference collision, which is retried with a new reference.
    private function create(Request $request, array $data, Nominator $nominator, Category $category): Nomination
    {
        $links = array_values(array_filter(array_map('trim', $data['evidence_links'] ?? [])));

        for ($attempt = 1; $attempt <= 4; $attempt++) {
            try {
                return DB::transaction(function () use ($request, $data, $nominator, $category, $links) {
                    $nominee = Nominee::create([
                        'name' => trim($data['nominee_name']),
                        'role' => trim($data['nominee_role']),
                        'contact' => filled($data['nominee_contact'] ?? null) ? trim($data['nominee_contact']) : null,
                    ]);

                    return Nomination::create([
                        'reference' => $this->reference(),
                        'category_id' => $category->id,
                        'nominator_id' => $nominator->id,
                        'nominee_id' => $nominee->id,
                        'reasons' => trim($data['reasons']),
                        'evidence_links' => $links ?: null,
                        'consent_version' => $data['consent_version'],
                        'consent_at' => now(),
                        'submitted_at' => now(),
                        'ip_hash' => $request->ip() ? Contact::hash($request->ip()) : null,
                    ]);
                });
            } catch (UniqueConstraintViolationException $e) {
                if (Nomination::where('nominator_id', $nominator->id)->where('category_id', $category->id)->exists()) {
                    throw new ApiError(409, 'already_nominated');
                }
                if ($attempt === 4) {
                    throw $e;
                }
            }
        }

        throw new RuntimeException('Could not create the nomination.');
    }

    private function reference(): string
    {
        do {
            $code = '';
            for ($i = 0; $i < 5; $i++) {
                $code .= self::ALPHABET[random_int(0, strlen(self::ALPHABET) - 1)];
            }
            $reference = 'GEGA-27-'.$code;
        } while (Nomination::where('reference', $reference)->exists());

        return $reference;
    }
}