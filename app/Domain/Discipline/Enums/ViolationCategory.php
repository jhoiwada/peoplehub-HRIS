<?php

declare(strict_types=1);

namespace App\Domain\Discipline\Enums;

enum ViolationCategory: string
{
    case ATTENDANCE = 'attendance';
    case CONDUCT = 'conduct';
    case PERFORMANCE = 'performance';
    case COMPLIANCE = 'compliance';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::ATTENDANCE => 'Kedisiplinan Presensi & Kehadiran',
            self::CONDUCT => 'Etika Kerja & Perilaku',
            self::PERFORMANCE => 'Kinerja & Kelalaian Kerja',
            self::COMPLIANCE => 'Kepatuhan Regulasi & SOP',
            self::OTHER => 'Lain-lain',
        };
    }
}
