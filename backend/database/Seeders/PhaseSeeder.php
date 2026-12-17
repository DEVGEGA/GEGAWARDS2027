<?php

namespace Database\Seeders;

use App\Models\Phase;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class PhaseSeeder extends Seeder
{
    // Dates are Lagos time (UTC+1). A window closes at 00:00 the day after its last day.
    // Safe to run twice: existing rows are never overwritten.
    public function run(): void
    {
        $utc = fn (?string $day) => $day ? Carbon::parse($day, 'Africa/Lagos')->utc() : null;

        $rows = [
            'info_site' => ['2027-01-26', null],
            'nominations' => ['2027-02-09', '2027-02-23'],
            'screening' => ['2027-02-23', '2027-03-02'],
            'jury' => ['2027-03-02', '2027-03-16'],
            'voting' => ['2027-03-17', '2027-04-09'],
            'audit' => ['2027-04-09', '2027-04-15'],
            'results' => [null, null],
        ];

        foreach ($rows as $key => [$opens, $closes]) {
            Phase::firstOrCreate(['key' => $key], ['opens_at' => $utc($opens), 'closes_at' => $utc($closes)]);
        }
    }
}