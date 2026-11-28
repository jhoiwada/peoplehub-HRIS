<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Enums;

enum OvertimeProjectStatus: string
{
    case ACTIVE = 'active';
    case COMPLETED = 'completed';
    case ON_HOLD = 'on_hold';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'Aktif Berjalan',
            self::COMPLETED => 'Selesai',
            self::ON_HOLD => 'Ditangguhkan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::ACTIVE => 'green',
            self::COMPLETED => 'blue',
            self::ON_HOLD => 'amber',
        };
    }
}
