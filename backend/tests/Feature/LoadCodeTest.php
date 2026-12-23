<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;

uses(RefreshDatabase::class);

it('accepts the load test code only when the time machine is on', function (bool $staging, int $status) {
    config(['gega.hash_pepper' => str_repeat('p', 40), 'gega.turnstile_secret' => '',
        'gega.time_machine_enabled' => $staging, 'loadtest.code' => '246810']);
    Mail::fake();

    $this->postJson('/api/verify/request', ['channel' => 'email', 'contact' => 'a@loadtest.example'])->assertOk();
    $this->postJson('/api/verify/confirm', ['contact' => 'a@loadtest.example', 'code' => '246810'])->assertStatus($status);
})->with([[true, 200], [false, 422]]);
