<?php

namespace App\Http\Middleware;

use App\Support\Phases;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequirePhaseOpen
{
    // Use as phase:nominations or phase:voting. Check Phases::state() again inside
    // the write itself as well (defence in depth, R3).
    public function handle(Request $request, Closure $next, string $key): Response
    {
        if (Phases::state($key) !== 'open') {
            return response()->json(['message' => $key === 'voting' ? 'voting_closed' : 'window_closed'], 403);
        }

        return $next($request);
    }
}