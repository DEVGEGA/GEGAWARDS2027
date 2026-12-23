<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\NewsPost;
use App\Models\Tribute;
use App\Support\ApiError;
use App\Support\Phases;
use App\Support\Results;

class ContentController extends Controller
{
    private function lagos($time): ?string
    {
        return $time?->clone()->setTimezone('Africa/Lagos')->toIso8601String();
    }

    public function news()
    {
        $data = NewsPost::published()->orderByDesc('published_at')->limit(100)->get()->map(fn (NewsPost $p) => [
            'slug' => $p->slug,
            'title' => $p->title,
            'published_at' => $this->lagos($p->published_at),
            'image' => null,
        ])->values();

        return response()->json(['data' => $data]);
    }

    public function article(string $slug)
    {
        $post = NewsPost::published()->where('slug', $slug)->first();
        if (! $post) {
            throw new ApiError(404, 'not_found');
        }

        return response()->json(['data' => [
            'slug' => $post->slug,
            'title' => $post->title,
            'body' => $post->body,
            'published_at' => $this->lagos($post->published_at),
            'image' => null,
        ]]);
    }

    // Empty until voting opens. Afterwards only published finalists, in a fresh random order.
    public function nominees()
    {
        if (Phases::state('voting') === 'upcoming') {
            return response()->json(['data' => []]);
        }

        $data = Category::voting()->orderBy('sort_order')
            ->with(['candidates' => fn ($q) => $q->where('is_published', true)->with('nominee')])
            ->get()
            ->filter(fn (Category $c) => $c->candidates->isNotEmpty())
            ->map(fn (Category $c) => [
                'id' => $c->id,
                'name' => $c->name,
                'finalists' => $c->candidates->shuffle()->map(fn ($f) => [
                    'id' => $f->id,
                    'name' => $f->nominee->name,
                    'role' => $f->nominee->role,
                    'organisation' => $f->organisation,
                    'citation' => $f->citation,
                ])->values(),
            ])->values();

        return response()->json(['data' => $data]);
    }

    public function results()
    {
        $winners = Results::published();
        if ($winners !== null) {
            return response()->json(['data' => ['status' => 'published', 'winners' => $winners,
                'tributes' => Tribute::with('category')->orderBy('id')->get()->map(fn (Tribute $t) => [
                    'honour' => $t->category->name, 'name' => $t->name, 'citation' => $t->citation,
                ])]]);
        }
        $auditing = Phases::all()->has('audit') && Phases::state('audit') !== 'upcoming';

        return response()->json(['data' => ['status' => $auditing ? 'auditing' : 'locked']]);
    }
}
