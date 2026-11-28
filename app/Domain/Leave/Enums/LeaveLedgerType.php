<?php

declare(strict_types=1);

namespace App\Domain\Leave\Enums;

enum LeaveLedgerType: string
{
    case CREDIT = 'credit';
    case DEBIT = 'debit';
    case ADJUSTMENT = 'adjustment';
    case EXPIRED = 'expired';

    public function label(): string
    {
        return match ($this) {
            self::CREDIT => 'Penambahan / Alokasi Saldo',
            self::DEBIT => 'Pemotongan Saldo Cuti',
            self::ADJUSTMENT => 'Penyesuaian Manual',
            self::EXPIRED => 'Kadaluarsa Hak Cuti',
        };
    }
}
