<?php

use App\Models\OtpCode;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Everything below runs inside the scheduler, so it works even where the host disables shell functions.

// Codes are useless after 10 minutes and deleted after 24 hours.
Schedule::call(fn () => OtpCode::where('last_sent_at', '<', now()->subDay())->delete())
    ->hourly()
    ->name('otp-prune');

// Sends queued receipts. Stops itself before the next minute starts.
Schedule::call(fn () => Artisan::call('queue:work', ['--stop-when-empty' => true, '--max-time' => 50, '--tries' => 3]))
    ->everyMinute()
    ->name('queue-drain')
    ->withoutOverlapping(2);

// Failed jobs keep an email address in their payload, so they are removed after a week (R8).
Schedule::call(fn () => Artisan::call('queue:prune-failed', ['--hours' => 168]))
    ->daily()
    ->name('failed-jobs-prune');