<?php

namespace App\Services\Sms;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

// Real SMS provider. Never logs a number or a message. Stops at the daily cap (cost protection).
class BulkSmsGateway implements SmsGateway
{
    public function send(string $to, string $message): bool
    {
        $cfg = config('gega.sms');
        if (! $cfg['enabled'] || blank($cfg['url']) || blank($cfg['token']) || blank($cfg['sender'])) {
            Log::warning('SMS is not configured.');

            return false;
        }

        $key = 'sms-sent:'.now()->format('Ymd');
        Cache::add($key, 0, 90000);
        if (Cache::increment($key) > (int) $cfg['daily_cap']) {
            Log::warning('SMS daily cap reached.');

            return false;
        }

        try {
            $response = Http::withToken($cfg['token'])->acceptJson()->timeout(10)
                ->post($cfg['url'], $this->payload($cfg['sender'], $to, $message));

            return $response->successful();
        } catch (Throwable $e) {
            Log::error('SMS send failed', ['error' => class_basename($e)]);

            return false;
        }
    }

    // The provider's field names live here only. Confirm them against the provider's documentation.
    private function payload(string $sender, string $to, string $message): array
    {
        return ['from' => $sender, 'to' => ltrim($to, '+'), 'body' => $message];
    }
}
