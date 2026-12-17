<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('api')->group(function () {
    Route::get('/phases', [\App\Http\Controllers\PhaseController::class, 'index']);
});
Route::post('/_time-machine', [\App\Http\Controllers\TimeMachineController::class, 'set']);
Route::delete('/_time-machine', [\App\Http\Controllers\TimeMachineController::class, 'clear']);
