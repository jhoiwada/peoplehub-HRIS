<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Enums;

enum TicketPriority: string
{
    case LOW = 'low';
    case MEDIUM = 'medium';
    case HIGH = 'high';
    case URGENT = 'urgent';

    public function label(): string
    {
        return match ($this) {
            self::LOW => 'Rendah (Low)',
            self::MEDIUM => 'Sedang (Medium)',
            self::HIGH => 'Tinggi (High)',
            self::URGENT => 'Kritis / Sangat Mendesak (Urgent)',
        };
    }

    public function slaHours(): int
    {
        return match ($this) {
            self::LOW => 120, // 5 hari kerja
            self::MEDIUM => 72, // 3 hari kerja
            self::HIGH => 24, // 1 hari kerja
            self::URGENT => 8, // 8 jam respon investigasi
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::LOW => 'gray',
            self::MEDIUM => 'blue',
            self::HIGH => 'amber',
            self::URGENT => 'red',
        };
    }
}
