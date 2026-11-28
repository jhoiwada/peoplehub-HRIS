<?php

namespace App\Domain\Overtime\Enums;

enum ToilLedgerType: string
{
    case CREDIT = 'credit';
    case DEBIT = 'debit';
    case EXPIRED = 'expired';
    case ADJUSTMENT = 'adjustment';

    public function label(): string
    {
        return match ($this) {
            self::CREDIT => 'Kredit (Lembur Disetujui)',
            self::DEBIT => 'Debit (Istirahat Digunakan)',
            self::EXPIRED => 'Kedaluwarsa',
            self::ADJUSTMENT => 'Penyesuaian Manual HR',
        };
    }
}
