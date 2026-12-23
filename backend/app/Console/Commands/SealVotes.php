<?php

namespace App\Console\Commands;

use App\Support\Audit;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class SealVotes extends Command
{
    protected $signature = 'gega:seal';

    protected $description = 'Record the current end of the vote chain in the audit log';

    public function handle(): int
    {
        $head = DB::table('vote_chain')->where('id', 1)->first();
        if ($head->votes > 0) {
            Audit::record('votes.sealed', null, ['count' => (int) $head->votes, 'hash' => $head->hash]);
        }
        $this->info("Sealed {$head->votes} votes: {$head->hash}");

        return self::SUCCESS;
    }
}
