<?php

namespace App\Filament\Resources\AuditLogs;

use App\Filament\Resources\AuditLogs\Pages\ManageAuditLogs;
use App\Models\AuditLog;
use BackedEnum;
use Filament\Actions\ViewAction;
use Filament\Infolists\Components\TextEntry;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;

// Read-only (R9): no create, edit or delete anywhere.
class AuditLogResource extends Resource
{
    protected static ?string $model = AuditLog::class;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedClipboardDocumentList;

    protected static ?string $recordTitleAttribute = 'action';

    protected static ?string $modelLabel = 'audit entry';

    protected static ?string $pluralModelLabel = 'audit log';

    protected static ?int $navigationSort = 90;

    public static function canCreate(): bool
    {
        return false;
    }

    public static function infolist(Schema $schema): Schema
    {
        return $schema
            ->components([
                TextEntry::make('created_at')->label('When')->dateTime('j M Y, H:i:s', 'Africa/Lagos'),
                TextEntry::make('actor.name')->label('Who')->placeholder('System'),
                TextEntry::make('action'),
                TextEntry::make('record')
                    ->state(fn (AuditLog $record): string => $record->subject_type ? $record->subject_type.' #'.$record->subject_id : '-'),
                TextEntry::make('ip')->label('IP address')->placeholder('-'),
                TextEntry::make('details')
                    ->state(fn (AuditLog $record): string => $record->payload
                        ? json_encode($record->payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)
                        : '-')
                    ->columnSpanFull()
                    ->extraAttributes(['style' => 'white-space: pre-wrap; font-family: monospace;']),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->recordTitleAttribute('action')
            ->defaultSort('created_at', 'desc')
            ->columns([
                TextColumn::make('created_at')
                    ->label('When')
                    ->dateTime('j M Y, H:i:s', 'Africa/Lagos')
                    ->sortable(),
                TextColumn::make('actor.name')->label('Who')->placeholder('System'),
                TextColumn::make('action')->badge()->searchable(),
                TextColumn::make('subject_type')
                    ->label('Record')
                    ->formatStateUsing(fn (?string $state, AuditLog $record): string => $state ? $state.' #'.$record->subject_id : '-'),
                TextColumn::make('ip')->label('IP address')->toggleable(isToggledHiddenByDefault: true),
            ])
            ->recordActions([
                ViewAction::make(),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => ManageAuditLogs::route('/'),
        ];
    }
}