<?php

namespace App\Filament\Jury\Resources\Progress;

use App\Enums\Role;
use App\Filament\Jury\Resources\Progress\Pages\ManageProgress;
use App\Models\Category;
use App\Models\Nominee;
use App\Models\User;
use App\Support\Jury;
use App\Support\Phases;
use DomainException;
use Filament\Actions\Action;
use Filament\Forms\Components\CheckboxList;
use Filament\Forms\Components\Textarea;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

// The Chair's screen: who has finished (never their stars), then publishing.
class ProgressResource extends Resource
{
    protected static ?string $model = Category::class;

    protected static ?string $slug = 'progress';

    protected static ?string $modelLabel = 'category';

    protected static ?string $navigationLabel = 'Progress and finalists';

    public static function canAccess(): bool
    {
        return auth()->user()?->role === Role::Chair;
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->nominable()->withCount('candidates');
    }

    private static function tie(Category $record): array
    {
        try {
            return Jury::result($record->id, Jury::jurorIds());
        } catch (DomainException) {
            return ['tied' => [], 'open_seats' => 0];
        }
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order')
            ->paginated(false)
            ->columns([
                TextColumn::make('name')->label('Category'),
                TextColumn::make('waiting')->label('Still to finish')->wrap()->state(function (Category $record): string {
                    $progress = collect(Jury::progress($record->id, Jury::jurorIds()));
                    if ($progress->sum('total') === 0) {
                        return 'No shortlist';
                    }
                    $late = $progress->filter(fn ($p) => $p['done'] < $p['total'])->keys();

                    return $late->isEmpty() ? 'Complete' : User::whereIn('id', $late)->pluck('name')->implode(', ');
                }),
                TextColumn::make('candidates_count')->label('Published'),
            ])
            ->recordActions([
                Action::make('publish')
                    ->label('Publish')
                    ->visible(fn (): bool => Phases::state('jury') === 'closed' && Phases::state('voting') === 'upcoming')
                    ->modalDescription('Saves the finalists (or the jury honour winner). If there is a tie, choose below and say why.')
                    ->schema(function (Category $record): array {
                        $result = self::tie($record);
                        if ($result['open_seats'] === 0) {
                            return [];
                        }

                        return [
                            CheckboxList::make('chosen')->label("Tied: choose {$result['open_seats']}")->required()
                                ->options(Nominee::whereIn('id', $result['tied'])->pluck('name', 'id')->all()),
                            Textarea::make('reason')->required()->minLength(10)->maxLength(500),
                        ];
                    })
                    ->requiresConfirmation()
                    ->action(function (Category $record, array $data): void {
                        abort_unless(self::canAccess(), 403);
                        try {
                            Jury::publish($record->id, Jury::jurorIds(), auth()->user(),
                                array_map('intval', $data['chosen'] ?? []), $data['reason'] ?? '');
                            Notification::make()->title('Published')->success()->send();
                        } catch (DomainException $e) {
                            Notification::make()->title($e->getMessage())->danger()->send();
                        }
                    }),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageProgress::route('/')];
    }
}
