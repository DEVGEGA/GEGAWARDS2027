<?php

namespace App\Providers;

use App\Services\Sms\BulkSmsGateway;
use App\Services\Sms\LogSmsGateway;
use App\Services\Sms\SmsGateway;
use Illuminate\Support\Facades\Schedule;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // The real gateway only when SMS is switched on; otherwise the local stand-in.
        $this->app->bind(SmsGateway::class, fn () => config('gega.sms.enabled') ? new BulkSmsGateway : new LogSmsGateway);
    }

    public function boot(): void
    {
        $this->loadRoutesFrom(base_path('routes/voting.php'));
        Schedule::command('gega:seal')->hourly();

        // Strong passwords everywhere. In production they are also checked against known leaks.
        Password::defaults(fn () => app()->isProduction()
            ? Password::min(12)->mixedCase()->numbers()->symbols()->uncompromised()
            : Password::min(12));
    }
}
