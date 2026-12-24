<?php

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('serves the public read-only endpoints without any cookie', function (string $path) {
    $response = $this->getJson($path)->assertOk();

    expect($response->headers->getCookies())->toBeEmpty();
})->with(['/api/phases', '/api/categories', '/api/honours', '/api/news', '/api/nominees', '/api/results', '/api/channels']);

it('gives the session and CSRF cookies from /api/csrf', function () {
    $response = $this->get('/api/csrf')->assertNoContent();
    $names = collect($response->headers->getCookies())->map(fn ($cookie) => $cookie->getName())->all();

    expect($names)->toContain('XSRF-TOKEN');
});