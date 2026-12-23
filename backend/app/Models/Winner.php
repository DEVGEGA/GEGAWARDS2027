<?php

namespace App\Models;

use App\Models\Concerns\Audited;
use Illuminate\Database\Eloquent\Model;

class Winner extends Model
{
    use Audited;

    protected $guarded = [];

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function candidate()
    {
        return $this->belongsTo(Candidate::class);
    }
}
