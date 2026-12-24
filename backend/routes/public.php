<?php

use Illuminate\Support\Facades\Route;

// Public, read-only endpoints. They live outside the "web" group on purpose: no session,
// no cookies, no CSRF. That makes them cheap to serve and safe to cache at the edge.
// The prefix "api" is added where this file is loaded (bootstrap/app.php).
Route::get('/phases', [\App\Http\Controllers\PhaseController::class, 'index']);
Route::get('/channels', [\App\Http\Controllers\VerifyController::class, 'channels']);
Route::get('/categories', [\App\Http\Controllers\CategoryController::class, 'categories']);
Route::get('/honours', [\App\Http\Controllers\CategoryController::class, 'honours']);
Route::get('/news', [\App\Http\Controllers\ContentController::class, 'news']);
Route::get('/news/{slug}', [\App\Http\Controllers\ContentController::class, 'article']);
Route::get('/nominees', [\App\Http\Controllers\ContentController::class, 'nominees']);
Route::get('/results', [\App\Http\Controllers\ContentController::class, 'results']);