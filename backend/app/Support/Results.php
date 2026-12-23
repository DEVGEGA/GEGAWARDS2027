<?php

namespace App\Support;

use App\Models\Candidate;
use App\Models\Category;
use App\Models\Winner;
use DomainException;
use Illuminate\Support\Facades\DB;

// Declaring winners is separate from showing them: the public sees nothing until the results phase is open.
class Results
{
    private static function guard(): void
    {
        if (! Phases::all()->has('voting') || Phases::state('voting') !== 'closed') {
            throw new DomainException('Winners can be declared only after voting closes.');
        }
        if (Phases::state('results') === 'open') {
            throw new DomainException('Results are already public and cannot change.');
        }
        if (Ballot::verify() !== []) {
            throw new DomainException('The vote chain check failed. Run gega:verify and investigate.');
        }
        $unreviewed = DB::table('vote_flags as f')->where('f.action', 'flagged')
            ->whereRaw('f.id = (select max(id) from vote_flags where vote_id = f.vote_id)')->exists();
        if ($unreviewed) {
            throw new DomainException('Review every held vote first.');
        }
    }

    // Declares every clear winner. Returns the categories still without one (tie, no votes, or no jury choice).
    public static function declare(int $userId): array
    {
        self::guard();
        $tally = Ballot::tally();
        $pending = [];
        foreach (Category::nominable()->orderBy('sort_order')->with('candidates')->get() as $category) {
            if (Winner::where('category_id', $category->id)->exists()) {
                continue;
            }
            if ($category->kind === 'jury') {
                $top = $category->candidates;
            } else {
                $finalists = $category->candidates->where('is_published', true);
                $best = $finalists->max(fn ($c) => $tally[$c->id] ?? 0);
                $top = $best > 0 ? $finalists->filter(fn ($c) => ($tally[$c->id] ?? 0) === $best) : collect();
            }
            if ($top->count() === 1) {
                Winner::create(['category_id' => $category->id, 'candidate_id' => $top->first()->id]);
            } else {
                $pending[] = $category->name;
            }
        }
        $head = DB::table('vote_chain')->where('id', 1)->first();
        Audit::record('votes.sealed', null, ['count' => (int) $head->votes, 'hash' => $head->hash]);
        Audit::record('results.declared', null, ['pending' => $pending], $userId);

        return $pending;
    }

    public static function breakTie(Candidate $candidate, string $reason, int $userId): void
    {
        self::guard();
        $tally = Ballot::tally();
        $all = Candidate::where('category_id', $candidate->category_id)->where('is_published', true)->get();
        $best = $all->max(fn ($c) => $tally[$c->id] ?? 0);
        $tied = $all->filter(fn ($c) => ($tally[$c->id] ?? 0) === $best);
        if ($best === 0 || $tied->count() < 2 || ! $tied->contains('id', $candidate->id)) {
            throw new DomainException('This finalist is not part of a tie for first place.');
        }
        if (mb_strlen(trim($reason)) < 10) {
            throw new DomainException('A tie decision needs a written reason of at least 10 characters.');
        }
        Winner::updateOrCreate(['category_id' => $candidate->category_id], ['candidate_id' => $candidate->id, 'reason' => trim($reason)]);
        Audit::record('results.tie_decided', $candidate, ['reason' => trim($reason)], $userId);
    }

    public static function published(): ?array
    {
        if (! Phases::all()->has('results') || Phases::state('results') !== 'open' || ! Winner::exists()) {
            return null;
        }

        return Winner::with(['category', 'candidate.nominee'])->get()->sortBy('category.sort_order')->map(fn (Winner $w) => [
            'category' => $w->category->name,
            'winner' => $w->candidate->nominee->name,
            'organisation' => $w->candidate->organisation,
            'image' => null,
        ])->values()->all();
    }
}
