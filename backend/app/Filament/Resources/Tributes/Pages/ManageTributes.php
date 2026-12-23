<?php

namespace App\Filament\Resources\Tributes\Pages;

use App\Filament\Resources\Tributes\TributeResource;
use Filament\Actions\CreateAction;
use Filament\Resources\Pages\ManageRecords;

class ManageTributes extends ManageRecords
{
    protected static string $resource = TributeResource::class;

    protected function getHeaderActions(): array
    {
        return [CreateAction::make()];
    }
}
