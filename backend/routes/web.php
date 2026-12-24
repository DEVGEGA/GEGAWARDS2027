<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::post('/_time-machine', [\App\Http\Controllers\TimeMachineController::class, 'set']);
Route::delete('/_time-machine', [\App\Http\Controllers\TimeMachineController::class, 'clear']);

// Writes only. The public read-only endpoints are in routes/public.php.
Route::prefix('api')->group(function () {
    // Gives the browser its session and CSRF cookies. The website calls it once, before its first write.
    Route::get('/csrf', fn () => response()->noContent());

    Route::post('/verify/request', [\App\Http\Controllers\VerifyController::class, 'request']);
    Route::post('/verify/confirm', [\App\Http\Controllers\VerifyController::class, 'confirm']);
    Route::post('/nominations', [\App\Http\Controllers\NominationController::class, 'store'])->middleware('phase:nominations');
    Route::post('/contact', [\App\Http\Controllers\ContactController::class, 'store']);
});