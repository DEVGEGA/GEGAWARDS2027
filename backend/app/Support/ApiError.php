<?php

namespace App\Support;

use RuntimeException;

// An expected failure that becomes the { message, errors } JSON the website understands.
class ApiError extends RuntimeException
{
    public function __construct(public int $status, string $message, public array $errors = [])
    {
        parent::__construct($message);
    }

    public function render()
    {
        return response()->json(['message' => $this->getMessage(), 'errors' => (object) $this->errors], $this->status);
    }

    public function report(): bool
    {
        return false; // expected failures are not logged
    }
}