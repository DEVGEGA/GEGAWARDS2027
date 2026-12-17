<?php

namespace App\Models;

use App\Support\Phases;
use Illuminate\Database\Eloquent\Model;

class Phase extends Model
{
    protected $fillable = ['key', 'opens_at', 'closes_at', 'manual_override', 'override_reason'];

    protected function casts(): array
    {
        return ['opens_at' => 'datetime', 'closes_at' => 'datetime'];
    }

    protected static function booted(): void
    {
        static::saved(fn () => Phases::flush());
        static::deleted(fn () => Phases::flush());
    }
}