<?php

namespace App\Http\Middleware;

use Carbon\Carbon;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class TimeMachine
{
    public function handle(Request $request, Closure $next): Response
    {
        $offset = config('gega.time_machine_enabled') ? Cache::get('gega.time_offset') : null;
        if ($offset !== null) {
            Carbon::setTestNow(Carbon::createFromTimestamp(time() + (int) $offset));
        }

        $response = $next($request);

        if ($offset !== null) {
            $response->headers->set('X-Time-Machine', now()->toIso8601String());
        }

        return $response;
    }
}