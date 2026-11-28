<?php

declare(strict_types=1);

namespace App\Domain\EmploymentLetter\Enums;

enum LetterType: string
{
    case ACTIVE_EMPLOYMENT = 'active_employment';
    case EXPERIENCE_PAKLARING = 'experience_paklaring';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE_EMPLOYMENT => 'Surat Keterangan Kerja Aktif',
            self::EXPERIENCE_PAKLARING => 'Surat Pengalaman Kerja (Paklaring)',
        };
    }

    public function code(): string
    {
        return match ($this) {
            self::ACTIVE_EMPLOYMENT => 'SKK',
            self::EXPERIENCE_PAKLARING => 'PKL',
        };
    }
}
