<?php

namespace App\Console\Commands;

use App\Support\Ballot;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ExportVotes extends Command
{
    protected $signature = 'gega:export-votes';

    protected $description = 'Write the sealed votes to a CSV for the audit partners';

    public function handle(): int
    {
        $path = storage_path('app/votes-'.now()->format('Ymd-His').'.csv');
        $held = DB::table('votes')->tap(fn ($q) => Ballot::held($q))->pluck('id')->flip();
        $out = fopen($path, 'w');
        fputcsv($out, ['id', 'category_id', 'candidate_id', 'voter_hash', 'channel', 'ip_hash', 'cast_at_utc', 'prev_hash', 'hash', 'held']);
        foreach (DB::table('votes')->orderBy('id')->lazy(1000) as $v) {
            fputcsv($out, [$v->id, $v->category_id, $v->candidate_id, $v->voter_hash, $v->channel, $v->ip_hash, $v->cast_at, $v->prev_hash, $v->hash, $held->has($v->id) ? 'yes' : 'no']);
        }
        fclose($out);
        $this->info($path);

        return self::SUCCESS;
    }
}
