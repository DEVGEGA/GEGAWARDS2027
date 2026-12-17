<?php

namespace App\Http\Controllers;

use App\Support\Audit;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class TimeMachineController extends Controller
{
    // Anything wrong looks like a missing page. In production this is always a 404.
    private function guard(Request $request): void
    {
        $key = (string) config('gega.time_machine_key');
        abort_unless(
            config('gega.time_machine_enabled')
                && $key !== ''
                && hash_equals($key, (string) $request->header('X-Time-Machine-Key')),
            404
        );
    }

    public function set(Request $request)
    {
        $this->guard($request);
        $data = $request->validate(['at' => ['required', 'date']]);
        // Send an offset, for example 2027-03-17T00:00:00+01:00.
        $offset = Carbon::parse($data['at'], 'UTC')->getTimestamp() - time();
        Cache::forever('gega.time_offset', $offset);
        Audit::record('time_machine.set', null, ['at' => $data['at']]);

        return response()->json(['data' => ['at' => $data['at']]]);
    }

    public function clear(Request $request)
    {
        $this->guard($request);
        Cache::forget('gega.time_offset');
        Audit::record('time_machine.clear');

        return response()->noContent();
    }
}