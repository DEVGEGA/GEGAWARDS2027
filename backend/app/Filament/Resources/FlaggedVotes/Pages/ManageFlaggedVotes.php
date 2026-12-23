<?php

namespace App\Filament\Resources\FlaggedVotes\Pages;

use App\Filament\Resources\FlaggedVotes\FlaggedVoteResource;
use Filament\Resources\Pages\ManageRecords;

class ManageFlaggedVotes extends ManageRecords
{
    protected static string $resource = FlaggedVoteResource::class;
}
