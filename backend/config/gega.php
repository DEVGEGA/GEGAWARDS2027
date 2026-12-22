<?php

return [
    'time_machine_enabled' => env('TIME_MACHINE_ENABLED', false),
    'time_machine_key' => env('TIME_MACHINE_KEY'),
    // Secret key for hashing contacts. Never change it after launch, and back it up separately.
    'hash_pepper' => env('HASH_PEPPER'),
    // Cloudflare Turnstile secret. Empty only in local and testing; production then refuses everything.
    'turnstile_secret' => env('TURNSTILE_SECRET'),
    // Generous: many people on Nigerian mobile networks share one IP address.
    'otp_ip_per_hour' => (int) env('OTP_IP_PER_HOUR', 200),
    // The version of the Privacy Notice the consent checkbox refers to.
    'consent_version' => '1.0',
    // Where contact-form messages are sent.
    'contact_to' => env('CONTACT_TO', 'hello@thegegawards.com'),
    // SMS is off until the sender name is approved and these are filled in.
    'sms' => [
        'enabled' => (bool) env('SMS_ENABLED', false),
        'url' => env('SMS_URL'),
        'token' => env('SMS_TOKEN'),
        'sender' => env('SMS_SENDER'),
        'daily_cap' => (int) env('SMS_DAILY_CAP', 500),
    ],
];
