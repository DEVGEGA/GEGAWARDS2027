<?php

namespace App\Support;

use App\Models\Candidate;
use App\Models\Category;
use App\Models\JuryRating;
use App\Models\Nomination;
use App\Models\User;
use DomainException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

// The judging rules in one place. The juror and Chair screens only call these.
class Jury
{
    public static function jurorIds(): array
    {
        return User::whereIn('role', ['juror', 'chair'])->where('is_active', true)->pluck('id')->all();
    }

    public static function shortlisted(int $categoryId): Collection
    {
        return Nomination::where('category_id', $categoryId)->where('status', 'shortlisted')
            ->pluck('nominee_id')->unique()->values();
    }

    // $stars is 1 to 5. A recusal ("conflict of interest") carries no stars.
    public static function rate(User $juror, int $categoryId, int $nomineeId, ?int $stars, bool $recused = false): JuryRating
    {
        if (Phases::state('jury') !== 'open') {
            throw new DomainException('Judging is not open.');
        }
        if (! self::shortlisted($categoryId)->contains($nomineeId)) {
            throw new DomainException('This nominee is not on the shortlist.');
        }
        if (! $recused && ($stars === null || $stars < 1 || $stars > 5)) {
            throw new DomainException('Choose from one to five stars.');
        }

        return JuryRating::updateOrCreate(
            ['juror_id' => $juror->id, 'category_id' => $categoryId, 'nominee_id' => $nomineeId],
            ['stars' => $recused ? null : $stars, 'recused' => $recused],
        );
    }

    // For the Chair's progress screen: counts only, never stars.
    public static function progress(int $categoryId, array $jurorIds): array
    {
        $nominees = self::shortlisted($categoryId);
        $done = JuryRating::where('category_id', $categoryId)->whereIn('nominee_id', $nominees)
            ->whereIn('juror_id', $jurorIds)->get(['juror_id'])->countBy('juror_id');

        return collect($jurorIds)->mapWithKeys(fn ($id) => [$id => ['done' => $done->get($id, 0), 'total' => $nominees->count()]])->all();
    }

    // Who goes through, and who is tied for the remaining places. Never picks between equals.
    public static function result(int $categoryId, array $jurorIds): array
    {
        if (Phases::state('jury') !== 'closed') {
            throw new DomainException('Results are available only after judging closes.');
        }
        if ($jurorIds === []) {
            throw new DomainException('There are no jurors.');
        }
        foreach (self::progress($categoryId, $jurorIds) as $p) {
            if ($p['total'] === 0 || $p['done'] < $p['total']) {
                throw new DomainException('Every juror must rate or step aside for every shortlisted nominee.');
            }
        }

        $ratings = JuryRating::where('category_id', $categoryId)->whereIn('juror_id', $jurorIds)
            ->where('recused', false)->get()->groupBy('nominee_id');

        // Ranking key: average stars, then number of five-star ratings. Change the tie rule here.
        $ranked = self::shortlisted($categoryId)->map(function ($id) use ($ratings) {
            $stars = $ratings->get($id, collect())->pluck('stars');

            return ['id' => $id, 'key' => [round((float) $stars->avg(), 6), $stars->filter(fn ($s) => $s === 5)->count()]];
        })->sort(fn ($a, $b) => $b['key'] <=> $a['key'])->values();

        $seats = Category::findOrFail($categoryId)->kind === 'voting' ? 3 : 1;
        $tied = collect();
        if ($ranked->count() > $seats && $ranked[$seats - 1]['key'] === $ranked[$seats]['key']) {
            $tied = $ranked->filter(fn ($r) => $r['key'] === $ranked[$seats]['key']);
        }
        $winners = $ranked->take($seats)->reject(fn ($r) => $tied->contains('id', $r['id']))->pluck('id')->all();

        return [
            'winners' => $winners,
            'tied' => $tied->pluck('id')->values()->all(),
            'open_seats' => $tied->isEmpty() ? 0 : $seats - count($winners),
        ];
    }

    // $chosen and $reason are the Chair's tie decision. They are recorded in the audit log.
    public static function publish(int $categoryId, array $jurorIds, User $by, array $chosen = [], string $reason = ''): array
    {
        if (Phases::state('voting') !== 'upcoming') {
            throw new DomainException('Finalists cannot change once voting has opened.');
        }
        $result = self::result($categoryId, $jurorIds);
        $chosen = array_values(array_unique($chosen));
        if (count($chosen) !== $result['open_seats'] || array_diff($chosen, $result['tied']) !== []) {
            throw new DomainException("Choose exactly {$result['open_seats']} from the tied nominees.");
        }
        if ($chosen !== [] && mb_strlen(trim($reason)) < 10) {
            throw new DomainException('A tie decision needs a written reason of at least 10 characters.');
        }

        $ids = array_merge($result['winners'], $chosen);
        DB::transaction(function () use ($categoryId, $ids, $by, $chosen, $reason) {
            $category = Category::whereKey($categoryId)->lockForUpdate()->firstOrFail();
            Candidate::where('category_id', $categoryId)->whereNotIn('nominee_id', $ids)->delete();
            foreach ($ids as $id) {
                // A jury honour's winner stays unpublished until results (B8).
                Candidate::updateOrCreate(
                    ['category_id' => $categoryId, 'nominee_id' => $id],
                    ['is_published' => $category->kind === 'voting'],
                );
            }
            Audit::record('jury.finalists_published', $category, ['nominees' => $ids, 'tie_choice' => $chosen, 'reason' => trim($reason)], $by->id);
        });

        return $ids;
    }
}
