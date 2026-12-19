<?php

namespace App\Models;

use App\Models\Concerns\Audited;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Nominee extends Model
{
    use Audited;

    protected $guarded = [];

    // Lower-case, plain letters, no titles or punctuation: used to suggest merges, never to block anyone.
    public static function normalise(string $name): string
    {
        $n = Str::lower(Str::ascii($name));
        $n = preg_replace('/\b(dr|prof|professor|chief|mr|mrs|ms|miss|engr|hon|barr|alhaji|alhaja|pastor|rev|sir|dame|oba|otunba)\b/', ' ', $n);
        $n = preg_replace('/[^a-z0-9]+/', ' ', $n);

        return trim(preg_replace('/\s+/', ' ', $n));
    }

    protected static function booted(): void
    {
        static::saving(fn (Nominee $nominee) => $nominee->normalized_name = self::normalise($nominee->name));
    }
}