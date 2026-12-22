<?php

namespace App\Filament\Resources\JuryRatings;

use App\Filament\Resources\JuryRatings\Pages\ManageJuryRatings;
use App\Models\JuryRating;
use App\Support\Phases;
use Filament\Resources\Resource;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

// Individual ratings: super admin only, and only after judging closes. Read-only.
class JuryRatingResource extends Resource
{
    protected static ?string $model = JuryRating::class;

    protected static ?int $navigationSort = 70;

    public static function canAccess(): bool
    {
        return auth()->user()?->isSuperAdmin() === true && Phases::state('jury') === 'closed';
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function table(Table $table): Table
    {
        return $table->columns([
            TextColumn::make('category.name')->label('Category'),
            TextColumn::make('nominee.name')->label('Nominee')->searchable(),
            TextColumn::make('juror.name')->label('Juror'),
            TextColumn::make('stars')->placeholder('Stepped aside'),
        ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageJuryRatings::route('/')];
    }
}
