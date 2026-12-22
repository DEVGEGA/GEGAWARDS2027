<?php

namespace App\Models;

use App\Models\Concerns\Audited;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class NewsPost extends Model
{
    use Audited;

    protected $guarded = [];

    protected function casts(): array
    {
        return ['published_at' => 'datetime'];
    }

    public function scopePublished($query)
    {
        return $query->whereNotNull('published_at')->where('published_at', '<=', now());
    }

    // The address is made once from the title and never changes, so shared links keep working.
    protected static function booted(): void
    {
        static::creating(function (NewsPost $post) {
            if (filled($post->slug)) {
                return;
            }
            $base = Str::limit(Str::slug($post->title) ?: 'news', 100, '');
            $slug = $base;
            for ($i = 2; self::where('slug', $slug)->exists(); $i++) {
                $slug = $base.'-'.$i;
            }
            $post->slug = $slug;
        });
    }
}