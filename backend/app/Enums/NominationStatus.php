<?php

namespace App\Enums;

enum NominationStatus: string
{
    case Received = 'received';
    case Screened = 'screened';
    case Shortlisted = 'shortlisted';
    case Rejected = 'rejected';
}