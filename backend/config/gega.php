<?php

return [
    'time_machine_enabled' => env('TIME_MACHINE_ENABLED', false),
    'time_machine_key' => env('TIME_MACHINE_KEY'),
    // Secret key for hashing contacts. Never change it after launch, and back it up separately.
    'hash_pepper' => env('HASH_PEPPER'),
];