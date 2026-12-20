<?php

namespace App\Services\Sms;

use Illuminate\Support\Facades\Log;

// Stand-in until the BulkSMSNigeria gateway is connected. Messages are written to the log
// on a local machine only, and never in production.
class LogSmsGateway implements SmsGateway
{
    public function send(string $to, string $message): bool
    {
        if (app()->environment('local')) {
            Log::info('SMS (local only)', ['to' => $to, 'message' => $message]);

            return true;
        }
        Log::warning('SMS gateway is not configured.');

        return false;
    }
}