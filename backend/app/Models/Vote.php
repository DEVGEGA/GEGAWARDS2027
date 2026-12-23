<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// Written only by App\Support\Ballot. The database refuses changes.
class Vote extends Model
{
    public $timestamps = false;

    protected $guarded = [];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }
}
