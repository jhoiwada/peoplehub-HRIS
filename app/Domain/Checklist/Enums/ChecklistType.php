<?php

declare(strict_types=1);

namespace App\Domain\Checklist\Enums;

enum ChecklistType: string
{
    case ONBOARDING = 'onboarding';
    case OFFBOARDING = 'offboarding';

    public function label(): string
    {
        return match ($this) {
            self::ONBOARDING => 'Onboarding Karyawan Baru',
            self::OFFBOARDING => 'Offboarding Karyawan Keluar',
        };
    }
}
