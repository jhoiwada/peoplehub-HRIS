<?php

declare(strict_types=1);

namespace App\Domain\Recruitment\Enums;

enum ApplicationStage: string
{
    case APPLIED = 'applied';
    case SCREENING = 'screening';
    case HR_INTERVIEW = 'hr_interview';
    case USER_INTERVIEW = 'user_interview';
    case OFFERING = 'offering';
    case HIRED = 'hired';
    case REJECTED = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::APPLIED => 'Lamaran Masuk',
            self::SCREENING => 'Seleksi Berkas',
            self::HR_INTERVIEW => 'Wawancara HR',
            self::USER_INTERVIEW => 'Wawancara Teknis / User',
            self::OFFERING => 'Penawaran Kerja (Offering)',
            self::HIRED => 'Diterima Bekerja',
            self::REJECTED => 'Tidak Lolos / Ditolak',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::APPLIED => 'neutral',
            self::SCREENING => 'info',
            self::HR_INTERVIEW => 'warning',
            self::USER_INTERVIEW => 'warning',
            self::OFFERING => 'info',
            self::HIRED => 'success',
            self::REJECTED => 'danger',
        };
    }
}
