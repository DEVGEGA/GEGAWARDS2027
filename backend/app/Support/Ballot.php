<?php

namespace App\Support;

use App\Models\AuditLog;
use App\Models\Candidate;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

class Ballot
{
    public static function cast(string $voter, string $channel, ?string $ip, int $categoryId, int $candidateId): void
    {
        $candidate = Candidate::whereKey($candidateId)->where('category_id', $categoryId)->where('is_published', true)->exists();
        if (! $candidate) {
            throw new ApiError(422, 'invalid_candidate');
        }
        try {
            DB::transaction(function () use ($voter, $channel, $ip, $categoryId, $candidateId) {
                // One row lock makes votes join the chain one at a time.
                $head = DB::table('vote_chain')->where('id', 1)->lockForUpdate()->first();
                if (Phases::state('voting') !== 'open') {
                    throw new ApiError(403, 'voting_closed');
                }
                if (! DB::table('voters')->where('voter_hash', $voter)->exists()) {
                    $code = '';
                    for ($i = 0; $i < 6; $i++) {
                        $code .= '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[random_int(0, 31)];
                    }
                    DB::table('voters')->insert(['voter_hash' => $voter, 'reference' => 'GEGA-V-27-'.$code]);
                }
                $row = [
                    'category_id' => $categoryId, 'candidate_id' => $candidateId, 'voter_hash' => $voter,
                    'channel' => $channel, 'ip_hash' => $ip ? Contact::hash($ip) : null,
                    'cast_at' => now()->utc()->format('Y-m-d H:i:s'), 'prev_hash' => $head->hash,
                ];
                $row['hash'] = self::seal($row);
                DB::table('votes')->insert($row);
                DB::table('vote_chain')->where('id', 1)->update(['votes' => $head->votes + 1, 'hash' => $row['hash']]);
                self::flagBursts($row['ip_hash']);
            }, 3);
        } catch (UniqueConstraintViolationException) {
            throw new ApiError(409, 'already_voted');
        }
    }

    private static function seal(array $r): string
    {
        return Contact::hash(json_encode([$r['prev_hash'], (int) $r['category_id'], (int) $r['candidate_id'],
            $r['voter_hash'], $r['channel'], $r['ip_hash'], $r['cast_at']]));
    }

    private static function flagBursts(?string $ipHash): void
    {
        if (! $ipHash) {
            return;
        }
        $minutes = config('voting.flag_window_minutes');
        $recent = DB::table('votes')->where('ip_hash', $ipHash)
            ->where('cast_at', '>=', now()->utc()->subMinutes($minutes)->format('Y-m-d H:i:s'));
        if ((clone $recent)->distinct()->count('voter_hash') <= config('voting.flag_voters_per_ip')) {
            return;
        }
        $new = $recent->whereNotExists(fn ($q) => $q->from('vote_flags')->whereColumn('vote_flags.vote_id', 'votes.id'))->pluck('id');
        foreach ($new as $id) {
            self::mark($id, 'flagged', 'Many voters from one address in a short time');
        }
    }

    private static function mark(int $voteId, string $action, string $reason, ?int $userId = null): void
    {
        DB::table('vote_flags')->insert(['vote_id' => $voteId, 'action' => $action, 'reason' => $reason,
            'user_id' => $userId, 'created_at' => now()]);
    }

    public static function review(int $voteId, bool $count, string $reason, int $userId): void
    {
        if (mb_strlen(trim($reason)) < 10) {
            throw new ApiError(422, 'A review needs a written reason of at least 10 characters.');
        }
        $action = $count ? 'released' : 'excluded';
        self::mark($voteId, $action, trim($reason), $userId);
        Audit::record('vote.'.$action, null, ['vote_id' => $voteId, 'reason' => trim($reason)], $userId);
    }

    // Narrows a votes query to those whose latest flag is not "released".
    public static function held($query): void
    {
        $query->whereExists(fn (Builder $q) => $q->from('vote_flags as f')->whereColumn('f.vote_id', 'votes.id')
            ->where('f.action', '!=', 'released')
            ->whereRaw('f.id = (select max(id) from vote_flags where vote_id = votes.id)'));
    }

    // candidate id => votes that count. Staff only (R7).
    public static function tally(): array
    {
        $held = DB::table('votes')->tap(fn ($q) => self::held($q))->select('id');

        return DB::table('votes')->whereNotIn('id', $held)->selectRaw('candidate_id, count(*) as total')
            ->groupBy('candidate_id')->pluck('total', 'candidate_id')->map(fn ($n) => (int) $n)->all();
    }

    // Returns a list of problems. Empty means the chain and every earlier seal still match.
    public static function verify(): array
    {
        $seals = AuditLog::where('action', 'votes.sealed')->get()->mapWithKeys(fn ($a) => [$a->payload['count'] => $a->payload['hash']]);
        $prev = str_repeat('0', 64);
        $n = 0;
        foreach (DB::table('votes')->orderBy('id')->lazy(1000) as $vote) {
            $n++;
            if ($vote->prev_hash !== $prev || ! hash_equals($vote->hash, self::seal((array) $vote))) {
                return ["Chain broken at vote id {$vote->id}."];
            }
            $prev = $vote->hash;
            if (isset($seals[$n]) && $seals[$n] !== $prev) {
                return ["Vote {$n} does not match an earlier seal."];
            }
        }
        $head = DB::table('vote_chain')->where('id', 1)->first();
        $problems = [];
        if ((int) $head->votes !== $n || $head->hash !== $prev) {
            $problems[] = 'The end of the chain does not match: votes may have been removed or added.';
        }
        if ($seals->keys()->max() > $n) {
            $problems[] = 'There are fewer votes than were sealed.';
        }

        return $problems;
    }
}
