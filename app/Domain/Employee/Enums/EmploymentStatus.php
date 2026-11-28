<?php

declare(strict_types=1);

namespace App\Domain\Employee\Enums;

enum EmploymentStatus: string
{
    case PERMANENT = 'permanent';
    case CONTRACT = 'contract';
    case PROBATION = 'probation';
    case INTERN = 'intern';

    public function label(): string
    {
        return match ($this) {
            self::PERMANENT => 'Karyawan Tetap (PKWTT)',
            self::CONTRACT => 'Karyawan Kontrak (PKWT)',
            self::PROBATION => 'Masa Percobaan (Probasi)',
            self::INTERN => 'Magang (Internship)',
        };
    }
}
