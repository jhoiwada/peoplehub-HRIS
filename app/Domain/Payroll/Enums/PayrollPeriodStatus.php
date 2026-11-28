<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Enums;

enum PayrollPeriodStatus: string
{
    case DRAFT = 'draft';
    case CALCULATED = 'calculated';
    case APPROVED = 'approved';
    case PAID = 'paid';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Konsep (Draft)',
            self::CALCULATED => 'Sudah Dihitung (Calculated)',
            self::APPROVED => 'Disetujui & Terkunci (Approved)',
            self::PAID => 'Telah Dibayar (Paid)',
        };
    }
}
