<?php

namespace App\Filament\Resources\Nominations\Pages;

use App\Filament\Resources\Nominations\NominationResource;
use Filament\Resources\Pages\ManageRecords;

class ManageNominations extends ManageRecords
{
    protected static string $resource = NominationResource::class;
}