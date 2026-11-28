<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Enums;

enum PayslipStatus: string
{
    case DRAFT = 'draft';
    case PUBLISHED = 'published';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Konsep',
            self::PUBLISHED => 'Diterbitkan',
        };
    }
}
