<?php

namespace App\Filament\Resources\FlaggedVotes;

use App\Filament\Resources\FlaggedVotes\Pages\ManageFlaggedVotes;
use App\Models\Vote;
use App\Support\Ballot;
use Filament\Actions\Action;
use Filament\Forms\Components\Textarea;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

// Held votes. The voter's choice is deliberately not shown to the reviewer.
class FlaggedVoteResource extends Resource
{
    protected static ?string $model = Vote::class;

    protected static ?string $slug = 'flagged-votes';

    protected static ?string $modelLabel = 'held vote';

    protected static ?int $navigationSort = 80;

    public static function canAccess(): bool
    {
        return auth()->user()?->isSuperAdmin() === true;
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->where(fn ($q) => Ballot::held($q->getQuery()));
    }

    private static function decide(string $name, bool $count): Action
    {
        return Action::make($name)
            ->schema([Textarea::make('reason')->required()->minLength(10)->maxLength(500)])
            ->action(function (Vote $record, array $data) use ($count): void {
                abort_unless(self::canAccess(), 403);
                Ballot::review($record->id, $count, $data['reason'], auth()->id());
            });
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('cast_at')->label('Cast (UTC)')->sortable(),
                TextColumn::make('category.name')->label('Category'),
                TextColumn::make('channel'),
                TextColumn::make('ip_hash')->label('Address')->limit(10),
            ])
            ->recordActions([self::decide('count', true)->label('Count it'), self::decide('exclude', false)->color('danger')]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageFlaggedVotes::route('/')];
    }
}
