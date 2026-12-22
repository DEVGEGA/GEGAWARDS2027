<?php

use Illuminate\Support\Facades\Route;

beforeEach(function () {
    config(['proxy.secret' => 'right']);
    Route::get('/_ip', fn () => request()->ip());
});

it('uses the forwarded address only with the right secret', function (string $secret, string $expected) {
    $this->get('/_ip', ['X-Proxy-Secret' => $secret, 'X-Real-Client-IP' => '203.0.113.9'])
        ->assertContent($expected);
})->with([['right', '203.0.113.9'], ['wrong', '127.0.0.1']]);
