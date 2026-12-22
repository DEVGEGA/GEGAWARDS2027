<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasLabel;

enum Role: string implements HasColor, HasLabel
{
    case SuperAdmin = 'super_admin';
    case Screener = 'screener';
    case Viewer = 'viewer';
    case Juror = 'juror';
    case Chair = 'chair';

    public function judges(): bool
    {
        return $this === self::Juror || $this === self::Chair;
    }

    public function getLabel(): string
    {
        return match ($this) {
            self::SuperAdmin => 'Super admin',
            self::Screener => 'Screener',
            self::Viewer => 'Viewer',
            self::Juror => 'Juror',
            self::Chair => 'Jury Chair',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::SuperAdmin => 'danger',
            self::Screener => 'warning',
            self::Viewer => 'gray',
            self::Juror => 'info',
            self::Chair => 'success',
        };
    }

    public function label(): string
    {
        return $this->getLabel();
    }
}
