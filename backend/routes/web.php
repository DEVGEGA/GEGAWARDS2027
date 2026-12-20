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

Route::prefix('api')->group(function () {
    Route::post('/verify/request', [\App\Http\Controllers\VerifyController::class, 'request']);
    Route::post('/verify/confirm', [\App\Http\Controllers\VerifyController::class, 'confirm']);
});

Route::prefix('api')->group(function () {
    Route::get('/categories', [\App\Http\Controllers\CategoryController::class, 'categories']);
    Route::get('/honours', [\App\Http\Controllers\CategoryController::class, 'honours']);
    Route::post('/nominations', [\App\Http\Controllers\NominationController::class, 'store'])->middleware('phase:nominations');
});
