<?php

namespace App\Filament\Resources\Tributes;

use App\Filament\Resources\Tributes\Pages\ManageTributes;
use App\Models\Category;
use App\Models\Tribute;
use Filament\Actions\DeleteAction;
use Filament\Actions\EditAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

// Conferred honours. Super admin only; shown publicly only once results are published.
class TributeResource extends Resource
{
    protected static ?string $model = Tribute::class;

    protected static ?int $navigationSort = 95;

    public static function canAccess(): bool
    {
        return auth()->user()?->isSuperAdmin() === true;
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            Select::make('category_id')->label('Tribute')->required()
                ->options(fn () => Category::whereNotIn('kind', ['voting', 'jury'])->orderBy('sort_order')->pluck('name', 'id')->all()),
            TextInput::make('name')->required()->maxLength(160),
            Textarea::make('citation')->maxLength(500),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([TextColumn::make('category.name')->label('Tribute'), TextColumn::make('name')])
            ->recordActions([EditAction::make(), DeleteAction::make()]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageTributes::route('/')];
    }
}
