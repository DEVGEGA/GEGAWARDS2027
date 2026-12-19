<?php

namespace App\Models;

use App\Models\Concerns\Audited;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use Audited;

    protected $guarded = [];

    // The 24 honours that take nominations (20 voting and 4 jury).
    public function scopeNominable($query)
    {
        return $query->whereIn('kind', ['voting', 'jury']);
    }

    public function scopeVoting($query)
    {
        return $query->where('kind', 'voting');
    }
}