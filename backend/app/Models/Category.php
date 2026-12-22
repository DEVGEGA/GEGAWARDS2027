<?php

namespace App\Models;

use App\Models\Concerns\Audited;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use Audited;

    protected $guarded = [];

    public function nominations(): HasMany
    {
        return $this->hasMany(Nomination::class);
    }

    public function candidates(): HasMany
    {
        return $this->hasMany(Candidate::class);
    }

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