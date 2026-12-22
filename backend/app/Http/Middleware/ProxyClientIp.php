<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

// Behind the Worker every request comes from Cloudflare. Use the visitor's address, but only when the Worker proves itself.
class ProxyClientIp
{
    public function handle(Request $request, Closure $next)
    {
        $secret = (string) config('proxy.secret');
        $ip = (string) $request->header('X-Real-Client-IP');

        if ($secret !== '' && hash_equals($secret, (string) $request->header('X-Proxy-Secret'))
            && filter_var($ip, FILTER_VALIDATE_IP)) {
            $request->server->set('REMOTE_ADDR', $ip);
        }

        return $next($request);
    }
}
