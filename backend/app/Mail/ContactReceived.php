<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class ContactReceived extends Mailable implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(
        public string $senderName,
        public string $senderEmail,
        public string $topic,
        public string $body,
    ) {
    }

    // The sender's address goes only in Reply-To, never in a header we build ourselves.
    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address($this->senderEmail)],
            subject: 'GEGA website message: '.$this->topic,
        );
    }

    public function content(): Content
    {
        return new Content(text: 'mail.contact');
    }
}