<?php

namespace App\Filament\Resources\Shortlist;

use App\Filament\Resources\Shortlist\Pages\ManageShortlist;
use App\Models\Category;
use App\Support\Screening;
use BackedEnum;
use Filament\Resources\Resource;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

// One row per nominable category: how many nominations, and how many of the seven slots are filled.
class ShortlistResource extends Resource
{
    protected static ?string $model = Category::class;

    protected static ?string $slug = 'shortlist';

    protected static ?string $modelLabel = 'category';

    protected static ?string $pluralModelLabel = 'shortlist';

    protected static ?string $navigationLabel = 'Shortlist';

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedListBullet;

    protected static ?int $navigationSort = 40;

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->nominable()
            ->withCount([
                'nominations',
                'nominations as shortlisted_count' => fn ($q) => $q->where('status', 'shortlisted'),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('sort_order')
            ->paginated(false)
            ->columns([
                TextColumn::make('name')->label('Category'),
                TextColumn::make('group_name')->label('Group'),
                TextColumn::make('nominations_count')->label('Nominations'),
                TextColumn::make('shortlisted')
                    ->label('Shortlisted')
                    ->state(fn (Category $record): string => $record->kind === 'voting'
                        ? $record->shortlisted_count.' of '.Screening::SHORTLIST_SIZE
                        : $record->shortlisted_count.' (jury)')
                    ->badge()
                    ->color(fn (Category $record): string => $record->kind === 'voting' && $record->shortlisted_count >= Screening::SHORTLIST_SIZE ? 'success' : 'warning'),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageShortlist::route('/')];
    }
}