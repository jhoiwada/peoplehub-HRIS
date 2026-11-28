<?php

namespace App\Domain\Calendar\Enums;

enum HolidayType: string
{
    case NATIONAL_HOLIDAY = 'national_holiday';
    case COLLECTIVE_LEAVE = 'collective_leave';
    case COMPANY_HOLIDAY = 'company_holiday';

    public function label(): string
    {
        return match ($this) {
            self::NATIONAL_HOLIDAY => 'Libur Nasional',
            self::COLLECTIVE_LEAVE => 'Cuti Bersama',
            self::COMPANY_HOLIDAY => 'Libur Perusahaan',
        };
    }
}
