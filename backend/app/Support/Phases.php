<?php

namespace App\Support;

use App\Models\Phase;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class Phases
{
    public const KEYS = ['info_site', 'nominations', 'screening', 'jury', 'voting', 'audit', 'results'];

    private static ?Collection $cache = null;

    public static function flush(): void
    {
        self::$cache = null;
    }

    public static function all(): Collection
    {
        return self::$cache ??= Phase::all()->keyBy('key');
    }

    // upcoming, open or closed. Open from opens_at (inclusive) until closes_at (exclusive).
    // Always computed from the clock, never from a scheduler. A missing phase fails closed.
    public static function state(string $key): string
    {
        $phase = self::all()->get($key);
        if (! $phase) {
            return 'closed';
        }
        if ($phase->manual_override === 'open') {
            return 'open';
        }
        if ($phase->manual_override === 'closed') {
            return 'closed';
        }
        $now = now();
        if ($phase->opens_at === null || $now->lt($phase->opens_at)) {
            return 'upcoming';
        }
        if ($phase->closes_at !== null && $now->gte($phase->closes_at)) {
            return 'closed';
        }

        return 'open';
    }

    public static function override(string $key, ?string $mode, ?string $reason = null, ?int $actorId = null): void
    {
        if (! in_array($key, self::KEYS, true)) {
            throw new InvalidArgumentException("Unknown phase [$key].");
        }
        if ($mode !== null && ! in_array($mode, ['open', 'closed'], true)) {
            throw new InvalidArgumentException('Override must be open, closed or null.');
        }
        if ($mode !== null && trim((string) $reason) === '') {
            throw new InvalidArgumentException('An override needs a reason.');
        }

        DB::transaction(function () use ($key, $mode, $reason, $actorId) {
            $phase = Phase::where('key', $key)->firstOrFail();
            $before = $phase->manual_override;
            $phase->update(['manual_override' => $mode, 'override_reason' => $mode ? $reason : null]);
            Audit::record('phase.override', $phase, [
                'key' => $key, 'from' => $before, 'to' => $mode, 'reason' => $reason,
            ], $actorId);
        });
    }
}