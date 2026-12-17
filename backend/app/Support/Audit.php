<?php

namespace App\Support;

use App\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;

class Audit
{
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
}