<?php

namespace App\Support;

use App\Enums\NominationStatus;
use App\Models\Category;
use App\Models\Nomination;
use App\Models\Nominee;
use DomainException;
use Illuminate\Support\Facades\DB;

// The screening rules in one place, so the admin screens and the tests use the same code.
class Screening
{
    public const SHORTLIST_SIZE = 7;

    public static function shortlist(Nomination $nomination): void
    {
        DB::transaction(function () use ($nomination) {
            // Locking the category row makes two screeners shortlisting at once take turns.
            $category = Category::whereKey($nomination->category_id)->lockForUpdate()->firstOrFail();
            $current = Nomination::whereKey($nomination->id)->firstOrFail();
            if ($current->status === NominationStatus::Shortlisted) {
                return;
            }
            if ($category->kind === 'voting') {
                $taken = Nomination::where('category_id', $category->id)
                    ->where('status', NominationStatus::Shortlisted->value)
                    ->pluck('nominee_id')->unique();
                if (! $taken->contains($current->nominee_id) && $taken->count() >= self::SHORTLIST_SIZE) {
                    throw new DomainException('This category already has seven shortlisted nominees.');
                }
            }
            $current->update(['status' => NominationStatus::Shortlisted, 'rejection_reason' => null]);
        });
    }

    public static function reject(Nomination $nomination, string $reason): void
    {
        if (mb_strlen(trim($reason)) < 10) {
            throw new DomainException('A rejection needs a written reason of at least 10 characters.');
        }
        $nomination->update(['status' => NominationStatus::Rejected, 'rejection_reason' => trim($reason)]);
    }

    public static function reopen(Nomination $nomination): void
    {
        $nomination->update(['status' => NominationStatus::Received, 'rejection_reason' => null]);
    }

    // Moves every nomination of $from to $to. Nothing is deleted.
    public static function merge(Nominee $from, Nominee $to): int
    {
        if ($from->is($to)) {
            throw new DomainException('Choose a different nominee to merge into.');
        }
        if ($from->merged_into_id !== null) {
            throw new DomainException('This nominee has already been merged.');
        }
        if ($to->merged_into_id !== null) {
            throw new DomainException('The chosen nominee has itself been merged. Choose the one it was merged into.');
        }

        return DB::transaction(function () use ($from, $to) {
            $moved = Nomination::where('nominee_id', $from->id)->get();
            foreach ($moved as $nomination) {
                $nomination->update(['nominee_id' => $to->id]);
            }
            $from->update(['merged_into_id' => $to->id]);
            Audit::record('nominee.merged', $from, ['into' => $to->id, 'nominations_moved' => $moved->count()], auth()->id());

            return $moved->count();
        });
    }
}