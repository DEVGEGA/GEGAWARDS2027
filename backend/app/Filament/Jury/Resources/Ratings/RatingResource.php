<?php

namespace App\Filament\Jury\Resources\Ratings;

use App\Filament\Jury\Resources\Ratings\Pages\ManageRatings;
use App\Models\JuryRating;
use App\Models\Nomination;
use App\Support\Jury;
use App\Support\Phases;
use DomainException;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Toggle;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;

// One row per shortlisted nominee. A juror only ever reads their own ratings (R4). Nominators are not shown.
class RatingResource extends Resource
{
    protected static ?string $model = Nomination::class;

    protected static ?string $slug = 'ratings';

    protected static ?string $modelLabel = 'nominee';

    protected static ?string $navigationLabel = 'My ratings';

    public static function canAccess(): bool
    {
        return auth()->user()?->role?->judges() === true;
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->whereIn('id', Nomination::selectRaw('min(id)')
            ->where('status', 'shortlisted')->groupBy('category_id', 'nominee_id'));
    }

    private static function mine(Nomination $record): ?JuryRating
    {
        return JuryRating::where('juror_id', auth()->id())->where('category_id', $record->category_id)
            ->where('nominee_id', $record->nominee_id)->first();
    }

    private static function all(Nomination $record)
    {
        return Nomination::where('category_id', $record->category_id)->where('nominee_id', $record->nominee_id)
            ->where('status', '!=', 'rejected')->get();
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            TextEntry::make('nominee.name')->label('Nominee'),
            TextEntry::make('nominee.role')->label('Role'),
            TextEntry::make('why')->label('Why they were nominated')->columnSpanFull()
                ->state(fn (Nomination $record): string => self::all($record)->pluck('reasons')->implode("\n\n"))
                ->extraAttributes(['style' => 'white-space: pre-wrap;']),
            TextEntry::make('links')->columnSpanFull()
                ->state(fn (Nomination $record): string => self::all($record)->pluck('evidence_links')->flatten()->filter()->unique()->implode("\n") ?: 'None')
                ->extraAttributes(['style' => 'white-space: pre-wrap;']),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->defaultSort('category_id')
            ->columns([
                TextColumn::make('category.name')->label('Category'),
                TextColumn::make('nominee.name')->label('Nominee')->searchable(),
                TextColumn::make('mine')->label('My rating')->badge()->state(function (Nomination $record): string {
                    $r = self::mine($record);

                    return $r === null ? 'Not rated' : ($r->recused ? 'Stepped aside' : $r->stars.' of 5');
                }),
            ])
            ->filters([SelectFilter::make('category_id')->label('Category')->relationship('category', 'name')])
            ->recordActions([
                ViewAction::make()->label('Read'),
                Action::make('rate')
                    ->visible(fn (): bool => Phases::state('jury') === 'open')
                    ->fillForm(fn (Nomination $record): array => [
                        'stars' => self::mine($record)?->stars,
                        'recused' => (bool) self::mine($record)?->recused,
                    ])
                    ->schema([
                        Select::make('stars')->options([1 => '1 star', 2 => '2 stars', 3 => '3 stars', 4 => '4 stars', 5 => '5 stars']),
                        Toggle::make('recused')->label('I have a conflict of interest, so I step aside'),
                    ])
                    ->action(function (Nomination $record, array $data): void {
                        try {
                            Jury::rate(auth()->user(), $record->category_id, $record->nominee_id,
                                filled($data['stars'] ?? null) ? (int) $data['stars'] : null, (bool) ($data['recused'] ?? false));
                            Notification::make()->title('Saved')->success()->send();
                        } catch (DomainException $e) {
                            Notification::make()->title($e->getMessage())->danger()->send();
                        }
                    }),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageRatings::route('/')];
    }
}
