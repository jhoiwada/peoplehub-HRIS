<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Enums;

enum OvertimeCompensationType: string
{
    case PAID = 'paid';
    case COMPENSATORY_OFF = 'compensatory_off';

    public function label(): string
    {
        return match ($this) {
            self::PAID => 'Uang Lembur (Dibayar)',
            self::COMPENSATORY_OFF => 'Cuti Pengganti (Compensatory Off)',
        };
    }
}
