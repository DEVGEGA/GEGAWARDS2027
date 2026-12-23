<?php

namespace App\Console\Commands;

use App\Support\Ballot;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class VerifyVotes extends Command
{
    protected $signature = 'gega:verify';

    protected $description = 'Check that no vote has been changed, removed or added';

    public function handle(): int
    {
        $problems = Ballot::verify();
        foreach ($problems as $problem) {
            $this->error($problem);
        }
        if ($problems === []) {
            $this->info('Vote chain is intact.');
        }

        return $problems === [] ? self::SUCCESS : self::FAILURE;
    }
}
