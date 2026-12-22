<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// Deliberately not audited: the audit log would show stars before judging closes.
class JuryRating extends Model
{
    protected $guarded = [];

    public function juror()
    {
        return $this->belongsTo(User::class, 'juror_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function nominee()
    {
        return $this->belongsTo(Nominee::class);
    }

    protected function casts(): array
    {
        return ['stars' => 'integer', 'recused' => 'boolean'];
    }
}
