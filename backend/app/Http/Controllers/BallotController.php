<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Support\ApiError;
use App\Support\Ballot;
use App\Support\Contact;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class BallotController extends Controller
{
    private function voter(Request $request): array
    {
        return $request->session()->get('verified') ?? throw new ApiError(401, 'unauthenticated');
    }

    public function show(Request $request)
    {
        $voter = $this->voter($request)['contact_hash'];
        $voted = DB::table('votes')->where('voter_hash', $voter)->pluck('category_id')->all();
        $categories = Category::voting()->orderBy('sort_order')
            ->with(['candidates' => fn ($q) => $q->where('is_published', true)->with('nominee')])->get()
            ->filter(fn ($c) => $c->candidates->isNotEmpty())
            ->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->name,
                'voted' => in_array($c->id, $voted),
                // Random per voter, but the same each time that voter returns.
                'finalists' => $c->candidates->sortBy(fn ($f) => Contact::hash($voter.':'.$f->id))->values()->map(fn ($f) => [
                    'id' => $f->id, 'name' => $f->nominee->name, 'role' => $f->nominee->role,
                    'organisation' => $f->organisation, 'citation' => $f->citation,
                ]),
            ])->values();

        return response()->json(['data' => ['categories' => $categories]]);
    }

    public function vote(Request $request)
    {
        $voter = $this->voter($request);
        $data = $request->validate(['category_id' => ['required', 'integer'], 'candidate_id' => ['required', 'integer']]);
        Ballot::cast($voter['contact_hash'], $voter['channel'], $request->ip(), (int) $data['category_id'], (int) $data['candidate_id']);

        return response()->json(['data' => ['recorded' => true]], 201);
    }

    public function summary(Request $request)
    {
        $voter = $this->voter($request)['contact_hash'];
        $votes = DB::table('votes')->where('voter_hash', $voter)->orderBy('id')->get(['category_id', 'cast_at']);
        $last = $votes->last();

        return response()->json(['data' => [
            'reference' => DB::table('voters')->where('voter_hash', $voter)->value('reference'),
            'recorded_at' => $last ? Carbon::parse($last->cast_at, 'UTC')->setTimezone('Africa/Lagos')->toIso8601String() : null,
            'voted' => $votes->pluck('category_id'),
        ]]);
    }
}
