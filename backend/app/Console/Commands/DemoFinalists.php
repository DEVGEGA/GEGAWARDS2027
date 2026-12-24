<?php

namespace App\Console\Commands;

use App\Models\Candidate;
use App\Models\Category;
use App\Models\Nominee;
use Illuminate\Console\Command;

class DemoFinalists extends Command
{
    protected $signature = 'gega:demo-finalists';

    protected $description = 'Staging only: publish three demo finalists in each voting category';

    public function handle(): int
    {
        // The time machine is off in production, so this can never run there.
        if (! config('gega.time_machine_enabled')) {
            $this->error('Refused: this is for staging only.');

            return self::FAILURE;
        }
        foreach (Category::voting()->get() as $category) {
            if (Candidate::where('category_id', $category->id)->exists()) {
                continue;
            }
            foreach (range(1, 3) as $i) {
                $nominee = Nominee::create(['name' => "Demo Finalist {$category->id}-{$i}", 'role' => 'Demo']);
                Candidate::create(['category_id' => $category->id, 'nominee_id' => $nominee->id, 'is_published' => true]);
            }
        }
        $this->info(Candidate::where('is_published', true)->count().' published finalists');

        return self::SUCCESS;
    }
}