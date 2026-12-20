<?php

namespace App\Filament\Resources\Nominations;

use App\Enums\NominationStatus;
use App\Filament\Resources\Nominations\Pages\ManageNominations;
use App\Models\Nomination;
use App\Models\Nominee;
use App\Support\Audit;
use App\Support\Screening;
use BackedEnum;
use DomainException;
use Filament\Actions\Action;
use Filament\Actions\ViewAction;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;

class NominationResource extends Resource
{
    protected static ?string $model = Nomination::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedInboxArrowDown;

    protected static ?string $recordTitleAttribute = 'reference';

    protected static ?int $navigationSort = 30;

    public static function canCreate(): bool
    {
        return false;
    }

    private static function fail(DomainException $e): void
    {
        Notification::make()->title($e->getMessage())->danger()->send();
    }

    private static function csvSafe(?string $value): string
    {
        $value = (string) $value;

        return preg_match('/^[=+\-@\t\r]/', $value) ? "'".$value : $value;
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema->components([
            TextEntry::make('reference'),
            TextEntry::make('status')->badge(),
            TextEntry::make('category.name')->label('Category'),
            TextEntry::make('nominee.name')->label('Nominee'),
            TextEntry::make('nominee.role')->label('Role'),
            TextEntry::make('nominee.contact')->label('Nominee website or contact')->placeholder('-'),
            TextEntry::make('nominator.name')->label('Nominated by'),
            TextEntry::make('submitted_at')->dateTime('j M Y, H:i', 'Africa/Lagos'),
            TextEntry::make('consent_version')->label('Consent version'),
            TextEntry::make('reasons')->columnSpanFull(),
            TextEntry::make('links')
                ->state(fn (Nomination $record): string => $record->evidence_links ? implode("\n", $record->evidence_links) : 'None')
                ->columnSpanFull()
                ->extraAttributes(['style' => 'white-space: pre-wrap;']),
            TextEntry::make('rejection_reason')->placeholder('-')->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        $colour = fn ($state): string => match ($state instanceof NominationStatus ? $state->value : $state) {
            'shortlisted' => 'success',
            'rejected' => 'danger',
            'screened' => 'info',
            default => 'gray',
        };

        return $table
            ->defaultSort('submitted_at', 'desc')
            ->columns([
                TextColumn::make('reference')->searchable(),
                TextColumn::make('category.name')->label('Category')->sortable(),
                TextColumn::make('nominee.name')->label('Nominee')->searchable(),
                TextColumn::make('nominee.role')->label('Role')->limit(40)->toggleable(),
                TextColumn::make('nominator.name')->label('Nominated by')->toggleable(),
                TextColumn::make('status')->badge()->color($colour)->sortable(),
                TextColumn::make('submitted_at')->label('Submitted')->dateTime('j M Y, H:i', 'Africa/Lagos')->sortable(),
            ])
            ->filters([
                SelectFilter::make('status')->options(collect(NominationStatus::cases())->mapWithKeys(fn ($s) => [$s->value => ucfirst($s->value)])->all()),
                SelectFilter::make('category_id')->label('Category')->relationship('category', 'name'),
            ])
            ->headerActions([
                Action::make('export')
                    ->label('Export CSV')
                    ->icon(Heroicon::OutlinedArrowDownTray)
                    ->visible(fn (): bool => auth()->user()?->can('update', new Nomination) === true)
                    ->action(function () {
                        abort_unless(auth()->user()?->can('update', new Nomination), 403);
                        Audit::record('nominations.exported', null, [], auth()->id());

                        return response()->streamDownload(function () {
                            $out = fopen('php://output', 'w');
                            fwrite($out, "\xEF\xBB\xBF");
                            fputcsv($out, ['Reference', 'Category', 'Nominee', 'Role', 'Nominated by', 'Status', 'Rejection reason', 'Submitted (Lagos)']);
                            Nomination::with(['category', 'nominee', 'nominator'])->orderBy('id')->chunkById(500, function ($rows) use ($out) {
                                foreach ($rows as $n) {
                                    fputcsv($out, array_map([self::class, 'csvSafe'], [
                                        $n->reference, $n->category->name, $n->nominee->name, $n->nominee->role,
                                        $n->nominator->name, $n->status->value, $n->rejection_reason,
                                        $n->submitted_at->clone()->setTimezone('Africa/Lagos')->format('Y-m-d H:i'),
                                    ]));
                                }
                            });
                            fclose($out);
                        }, 'gega-nominations-'.now('Africa/Lagos')->format('Ymd-His').'.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
                    }),
            ])
            ->recordActions([
                ViewAction::make(),
                Action::make('shortlist')
                    ->icon(Heroicon::OutlinedCheckCircle)
                    ->color('success')
                    ->visible(fn (Nomination $record): bool => auth()->user()?->can('update', $record) && $record->status !== NominationStatus::Shortlisted)
                    ->requiresConfirmation()
                    ->action(function (Nomination $record): void {
                        abort_unless(auth()->user()?->can('update', $record), 403);
                        try {
                            Screening::shortlist($record);
                            Notification::make()->title('Shortlisted')->success()->send();
                        } catch (DomainException $e) {
                            self::fail($e);
                        }
                    }),
                Action::make('reject')
                    ->icon(Heroicon::OutlinedXCircle)
                    ->color('danger')
                    ->visible(fn (Nomination $record): bool => auth()->user()?->can('update', $record) && $record->status !== NominationStatus::Rejected)
                    ->schema([Textarea::make('reason')->label('Reason (kept on record)')->required()->minLength(10)->maxLength(500)])
                    ->action(function (Nomination $record, array $data): void {
                        abort_unless(auth()->user()?->can('update', $record), 403);
                        try {
                            Screening::reject($record, $data['reason']);
                            Notification::make()->title('Rejected')->success()->send();
                        } catch (DomainException $e) {
                            self::fail($e);
                        }
                    }),
                Action::make('reopen')
                    ->icon(Heroicon::OutlinedArrowUturnLeft)
                    ->color('gray')
                    ->visible(fn (Nomination $record): bool => auth()->user()?->can('update', $record) && $record->status !== NominationStatus::Received)
                    ->requiresConfirmation()
                    ->action(function (Nomination $record): void {
                        abort_unless(auth()->user()?->can('update', $record), 403);
                        Screening::reopen($record);
                        Notification::make()->title('Returned to received')->success()->send();
                    }),
                Action::make('merge')
                    ->label('Same person as…')
                    ->icon(Heroicon::OutlinedArrowsPointingIn)
                    ->color('warning')
                    ->visible(fn (Nomination $record): bool => auth()->user()?->can('update', $record) === true)
                    ->modalDescription('Moves every nomination of this nominee to the one you choose. Nothing is deleted.')
                    ->schema(fn (Nomination $record): array => [
                        Select::make('target')
                            ->label('Merge into')
                            ->required()
                            ->searchable()
                            ->getSearchResultsUsing(fn (string $search): array => Nominee::where('normalized_name', 'like', '%'.Nominee::normalise($search).'%')
                                ->whereNull('merged_into_id')->where('id', '!=', $record->nominee_id)->limit(20)->get()
                                ->mapWithKeys(fn (Nominee $n) => [$n->id => $n->name.' · '.$n->role.' (#'.$n->id.')'])->all())
                            ->getOptionLabelUsing(fn ($value): ?string => ($n = Nominee::find($value)) ? $n->name.' · '.$n->role.' (#'.$n->id.')' : null),
                    ])
                    ->action(function (Nomination $record, array $data): void {
                        abort_unless(auth()->user()?->can('update', $record), 403);
                        try {
                            $moved = Screening::merge($record->nominee, Nominee::findOrFail($data['target']));
                            Notification::make()->title("Merged. {$moved} nomination(s) moved.")->success()->send();
                        } catch (DomainException $e) {
                            self::fail($e);
                        }
                    }),
            ]);
    }

    public static function getPages(): array
    {
        return ['index' => ManageNominations::route('/')];
    }
}