<?php

namespace App\Http\Controllers;

use App\Support\Phases;

class PhaseController extends Controller
{
    public function index()
    {
        $lagos = fn ($time) => $time?->clone()->setTimezone('Africa/Lagos')->toIso8601String();

        $data = collect(Phases::KEYS)->map(function (string $key) use ($lagos) {
            $phase = Phases::all()->get($key);

            return [
                'key' => $key,
                'opens_at' => $lagos($phase?->opens_at),
                'closes_at' => $lagos($phase?->closes_at),
                'state' => Phases::state($key),
            ];
        })->values();

        return response()->json(['data' => $data]);
    }
}