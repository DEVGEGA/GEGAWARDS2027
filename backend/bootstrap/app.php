<?php

use App\Http\Middleware\ProxyClientIp;
use App\Http\Middleware\RequirePhaseOpen;
use App\Http\Middleware\TimeMachine;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            Route::middleware([TimeMachine::class])->prefix('api')->group(base_path('routes/public.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->prepend(ProxyClientIp::class);
        $middleware->web(prepend: [TimeMachine::class]);
        $middleware->alias(['phase' => RequirePhaseOpen::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();