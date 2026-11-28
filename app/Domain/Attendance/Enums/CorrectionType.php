<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Enums;

enum CorrectionType: string
{
    case CLOCK_IN = 'clock_in';
    case CLOCK_OUT = 'clock_out';
    case BOTH = 'both';

    public function label(): string
    {
        return match ($this) {
            self::CLOCK_IN => 'Jam Masuk (Clock In)',
            self::CLOCK_OUT => 'Jam Pulang (Clock Out)',
            self::BOTH => 'Keduanya (Masuk & Pulang)',
        };
    }
}
