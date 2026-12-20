<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

// Queued: receipts go out through the database queue, drained every minute by the scheduler.
class NominationReceipt extends Mailable implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(
        public string $reference,
        public string $nominee,
        public string $category,
        public string $submittedAt,
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Your GEGA 2027 nomination receipt, '.$this->reference);
    }

    public function content(): Content
    {
        return new Content(text: 'mail.nomination-receipt');
    }
}