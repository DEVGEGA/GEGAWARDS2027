<?php

use App\Support\Contact;

beforeEach(fn () => config(['gega.hash_pepper' => str_repeat('p', 40)]));

it('treats the same inbox as the same email', function (string $a, string $b) {
    expect(Contact::emailHash($a))->toBe(Contact::emailHash($b));
})->with([
    ['A.B@gmail.com', 'ab@gmail.com'],
    ['ab+vote1@gmail.com', 'ab@gmail.com'],
    ['ab@googlemail.com', 'ab@gmail.com'],
    ['  Ada+x@Outlook.com ', 'ada@outlook.com'],
]);

it('keeps different people apart', function (string $a, string $b) {
    expect(Contact::emailHash($a))->not->toBe(Contact::emailHash($b));
})->with([
    ['a.b@outlook.com', 'ab@outlook.com'],
    ['ab@gmail.com', 'ab@yahoo.com'],
]);

it('accepts Nigerian mobile formats and rejects the rest', function (string $raw, ?string $expected) {
    expect(Contact::phone($raw))->toBe($expected);
})->with([
    ['0803 123 4567', '+2348031234567'],
    ['+234 803 123 4567', '+2348031234567'],
    ['2348031234567', '+2348031234567'],
    ['08031234567', '+2348031234567'],
    ['0213456789', null],
    ['+1 202 555 0100', null],
    ['080312345', null],
]);

it('hashes without leaking the contact, and refuses to work without the pepper', function () {
    $hash = Contact::emailHash('ada@example.com');
    expect($hash)->toMatch('/^[a-f0-9]{64}$/')->and($hash)->not->toContain('ada');

    config(['gega.hash_pepper' => str_repeat('q', 40)]);
    expect(Contact::emailHash('ada@example.com'))->not->toBe($hash);

    config(['gega.hash_pepper' => '']);
    expect(fn () => Contact::emailHash('ada@example.com'))->toThrow(RuntimeException::class);
});