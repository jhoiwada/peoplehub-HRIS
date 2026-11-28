<?php

namespace App\Domain\Overtime\Enums;

enum ToilDurationType: string
{
    case FULL_DAY = 'full_day';
    case HALF_DAY = 'half_day';
    case CUSTOM_HOURS = 'custom_hours';

    public function label(): string
    {
        return match ($this) {
            self::FULL_DAY => '1 Hari Kerja Penuh (8 Jam)',
            self::HALF_DAY => 'Setengah Hari Kerja (4 Jam)',
            self::CUSTOM_HOURS => 'Jam Istirahat Khusus',
        };
    }

    public function defaultHours(): float
    {
        return match ($this) {
            self::FULL_DAY => 8.0,
            self::HALF_DAY => 4.0,
            self::CUSTOM_HOURS => 1.0,
        };
    }
}
