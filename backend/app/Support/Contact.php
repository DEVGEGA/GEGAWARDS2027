<?php

namespace App\Support;

use RuntimeException;

class Contact
{
    // Email: trim, lower-case, drop any +tag, and for Gmail also drop dots (googlemail.com is gmail.com).
    public static function email(string $raw): string
    {
        $email = mb_strtolower(trim($raw));
        if (! str_contains($email, '@')) {
            return $email;
        }
        [$local, $domain] = explode('@', $email, 2);
        if ($domain === 'googlemail.com') {
            $domain = 'gmail.com';
        }
        $base = explode('+', $local, 2)[0];
        if ($base !== '') {
            $local = $base;
        }
        if ($domain === 'gmail.com') {
            $local = str_replace('.', '', $local);
        }

        return $local.'@'.$domain;
    }

    // Phone: valid Nigerian mobile numbers only, as +234XXXXXXXXXX. Same rule as the website form.
    public static function phone(string $raw): ?string
    {
        $digits = preg_replace('/[\s\-().]/', '', trim($raw));

        return preg_match('/^(?:\+?234|0)([789][01]\d{8})$/', $digits, $m) ? '+234'.$m[1] : null;
    }

    // Keyed hash (HMAC-SHA256). The contact cannot be read back from it, and it cannot be
    // recomputed without the pepper. Never log the input or the pepper.
    public static function hash(string $normalised): string
    {
        $pepper = (string) config('gega.hash_pepper');
        if (strlen($pepper) < 32) {
            throw new RuntimeException('HASH_PEPPER is missing or too short.');
        }

        return hash_hmac('sha256', $normalised, $pepper);
    }

    public static function emailHash(string $raw): string
    {
        return self::hash(self::email($raw));
    }

    public static function phoneHash(string $raw): ?string
    {
        $phone = self::phone($raw);

        return $phone ? self::hash($phone) : null;
    }
}