<?php

declare(strict_types=1);

namespace App\Domain\ExitInterview\Enums;

enum ExitInterviewStatus: string
{
    case SCHEDULED = 'scheduled';
    case SUBMITTED = 'submitted';
    case COMPLETED = 'completed';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::SCHEDULED => 'Dijadwalkan',
            self::SUBMITTED => 'Menunggu Review HR',
            self::COMPLETED => 'Selesai',
            self::CANCELLED => 'Dibatalkan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::SCHEDULED => 'blue',
            self::SUBMITTED => 'amber',
            self::COMPLETED => 'green',
            self::CANCELLED => 'gray',
        };
    }
}
