<?php

namespace App\Services\Sms;

interface SmsGateway
{
    // Plain ASCII text under 160 characters. Returns false if the message was not accepted.
    public function send(string $to, string $message): bool;
}