<?php

namespace App\Filament\Resources\Phases;

use App\Filament\Resources\Phases\Pages\ManagePhases;
use App\Models\Phase;
use App\Support\Phases;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

class PhaseResource extends Resource
{
    protected static ?string $model = Phase::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClock;

    protected static ?string $recordTitleAttribute = 'key';

    protected static ?int $navigationSort = 10;

    public static function canCreate(): bool
    {
        return false;
    }

    public static function table(Table $table): Table
    {
        $isSuperAdmin = fn (): bool => auth()->user()?->isSuperAdmin() === true;

        return $table
            ->defaultSort('id')
            ->paginated(false)
            ->columns([
                TextColumn::make('key')->label('Phase'),
                TextColumn::make('opens_at')->label('Opens (Lagos)')->dateTime('j M Y, H:i', 'Africa/Lagos')->placeholder('Not set'),
                TextColumn::make('closes_at')->label('Closes (Lagos)')->dateTime('j M Y, H:i', 'Africa/Lagos')->placeholder('Not set'),
                TextColumn::make('state')
                    ->state(fn (Phase $record): string => Phases::state($record->key))
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'open' => 'success',
                        'closed' => 'gray',
                        default => 'warning',
                    }),
                TextColumn::make('manual_override')->label('Override')->badge()->color('danger')->placeholder('None'),
                TextColumn::make('override_reason')->label('Reason')->limit(60)->placeholder('-'),
            ])
            ->recordActions([
                Action::make('override')
                    ->label('Override')
                    ->icon(Heroicon::OutlinedExclamationTriangle)
                    ->color('danger')
                    ->visible($isSuperAdmin)
                    ->modalDescription('This beats the clock. It is written to the audit log with your reason.')
                    ->schema([
                        Select::make('mode')
                            ->options(['open' => 'Force open', 'closed' => 'Force closed'])
                            ->required(),
                        Textarea::make('reason')
                            ->required()
                            ->minLength(10)
                            ->maxLength(500),
                    ])
                    ->action(function (Phase $record, array $data): void {
                        abort_unless(auth()->user()?->isSuperAdmin(), 403);
                        Phases::override($record->key, $data['mode'], $data['reason'], auth()->id());
                        Notification::make()->title('Override saved')->success()->send();
                    }),
                Action::make('clear')
                    ->label('Clear override')
                    ->color('gray')
                    ->visible(fn (Phase $record): bool => $record->manual_override !== null && $isSuperAdmin())
                    ->requiresConfirmation()
                    ->action(function (Phase $record): void {
                        abort_unless(auth()->user()?->isSuperAdmin(), 403);
                        Phases::override($record->key, null, null, auth()->id());
                        Notification::make()->title('Override cleared')->success()->send();
                    }),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManagePhases::route('/'),
        ];
    }
}