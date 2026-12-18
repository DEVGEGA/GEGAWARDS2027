<?php

namespace App\Support;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

class Audit
{
    private const HIDDEN = ['password', 'remember_token', 'app_authentication_secret', 'app_authentication_recovery_codes'];

    private const SKIP = ['created_at', 'updated_at'];

    // Never put raw contact details or one-time codes in the payload (R8).
    public static function record(string $action, ?Model $subject = null, array $payload = [], ?int $actorId = null): AuditLog
    {
        return AuditLog::create([
            'actor_id' => $actorId,
            'action' => $action,
            'subject_type' => $subject ? class_basename($subject) : null,
            'subject_id' => $subject?->getKey(),
            'payload' => $payload ?: null,
            'ip' => request()?->ip(),
        ]);
    }

    // Secrets become [hidden]; timestamps are dropped.
    public static function clean(array $values): array
    {
        $out = [];
        foreach ($values as $key => $value) {
            if (in_array($key, self::SKIP, true)) {
                continue;
            }
            $out[$key] = in_array($key, self::HIDDEN, true) ? '[hidden]' : $value;
        }

        return $out;
    }
}