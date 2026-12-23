<?php

namespace App\Filament\Resources\Tallies\Pages;

use App\Filament\Resources\Tallies\TallyResource;
use App\Support\Results;
use DomainException;
use Filament\Actions\Action;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\ManageRecords;

class ManageTallies extends ManageRecords
{
    protected static string $resource = TallyResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('declare')
                ->label('Declare winners')
                ->requiresConfirmation()
                ->modalDescription('Saves every clear winner and the jury honours. Nothing becomes public until the results phase is opened.')
                ->action(function (): void {
                    abort_unless(TallyResource::canAccess(), 403);
                    try {
                        $pending = Results::declare(auth()->id());
                        Notification::make()->title($pending === [] ? 'All winners declared' : 'Still without a winner: '.implode(', ', $pending))
                            ->status($pending === [] ? 'success' : 'warning')->persistent()->send();
                    } catch (DomainException $e) {
                        Notification::make()->title($e->getMessage())->danger()->send();
                    }
                }),
        ];
    }
}
