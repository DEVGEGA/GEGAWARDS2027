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

Route::prefix('api')->group(function () {
    Route::get('/news', [\App\Http\Controllers\ContentController::class, 'news']);
    Route::get('/news/{slug}', [\App\Http\Controllers\ContentController::class, 'article']);
    Route::get('/nominees', [\App\Http\Controllers\ContentController::class, 'nominees']);
    Route::get('/results', [\App\Http\Controllers\ContentController::class, 'results']);
    Route::post('/contact', [\App\Http\Controllers\ContactController::class, 'store']);
});

Route::prefix('api')->group(function () {
    Route::get('/news', [\App\Http\Controllers\ContentController::class, 'news']);
    Route::get('/news/{slug}', [\App\Http\Controllers\ContentController::class, 'article']);
    Route::get('/nominees', [\App\Http\Controllers\ContentController::class, 'nominees']);
    Route::get('/results', [\App\Http\Controllers\ContentController::class, 'results']);
    Route::post('/contact', [\App\Http\Controllers\ContactController::class, 'store']);
});
