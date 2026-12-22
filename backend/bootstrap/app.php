<?php

use App\Http\Middleware\ProxyClientIp;
use App\Http\Middleware\RequirePhaseOpen;
use App\Http\Middleware\TimeMachine;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->prepend(ProxyClientIp::class);
        $middleware->web(prepend: [TimeMachine::class]);
        $middleware->alias(['phase' => RequirePhaseOpen::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();