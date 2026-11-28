<?php

declare(strict_types=1);

namespace App\Domain\Discipline\Enums;

enum WarningLevel: string
{
    case VERBAL_WARNING = 'verbal_warning';
    case SP_1 = 'sp_1';
    case SP_2 = 'sp_2';
    case SP_3 = 'sp_3';

    public function label(): string
    {
        return match ($this) {
            self::VERBAL_WARNING => 'Surat Teguran Tertulis',
            self::SP_1 => 'Surat Peringatan Pertama (SP-1)',
            self::SP_2 => 'Surat Peringatan Kedua (SP-2)',
            self::SP_3 => 'Surat Peringatan Ketiga (SP-3 / Terakhir)',
        };
    }

    public function shortCode(): string
    {
        return match ($this) {
            self::VERBAL_WARNING => 'ST',
            self::SP_1 => 'SP-1',
            self::SP_2 => 'SP-2',
            self::SP_3 => 'SP-3',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::VERBAL_WARNING => 'neutral',
            self::SP_1 => 'warning',
            self::SP_2 => 'warning',
            self::SP_3 => 'danger',
        };
    }
}
