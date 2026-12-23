<?php

namespace App\Filament\Resources\Tallies;

use App\Filament\Resources\Tallies\Pages\ManageTallies;
use App\Models\Candidate;
use App\Support\Ballot;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

// Vote counts: super admin only (R7). Held votes are not included.
class TallyResource extends Resource
{
    protected static ?string $model = Candidate::class;

    protected static ?string $slug = 'tallies';

    protected static ?string $modelLabel = 'tally';

    protected static ?string $pluralModelLabel = 'tallies';

    protected static ?int $navigationSort = 90;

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
        return parent::getEloquentQuery()->where('is_published', true);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('category_id')
            ->paginated(false)
            ->columns([
                TextColumn::make('category.name')->label('Category'),
                TextColumn::make('nominee.name')->label('Finalist'),
                TextColumn::make('votes')->state(fn (Candidate $record): int => once(fn () => Ballot::tally())[$record->id] ?? 0),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageTallies::route('/')];
    }
}
