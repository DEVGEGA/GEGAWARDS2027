<?php

use App\Http\Controllers\BallotController;
use Illuminate\Support\Facades\Route;

Route::middleware('web')->prefix('api')->group(function () {
    Route::middleware('phase:voting')->group(function () {
        Route::get('/ballot', [BallotController::class, 'show']);
        Route::post('/votes', [BallotController::class, 'vote']);
    });
    Route::get('/ballot/summary', [BallotController::class, 'summary']);
});
