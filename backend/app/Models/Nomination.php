<?php

namespace App\Models;

use App\Enums\NominationStatus;
use App\Models\Concerns\Audited;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Nomination extends Model
{
    use Audited;

    protected $guarded = [];

    protected $attributes = ['status' => 'received'];

    protected function casts(): array
    {
        return [
            'status' => NominationStatus::class,
            'evidence_links' => 'array',
            'consent_at' => 'datetime',
            'submitted_at' => 'datetime',
        ];
    }

    public function category(): BelongsTo { return $this->belongsTo(Category::class); }

    public function nominator(): BelongsTo { return $this->belongsTo(Nominator::class); }

    public function nominee(): BelongsTo { return $this->belongsTo(Nominee::class); }
}