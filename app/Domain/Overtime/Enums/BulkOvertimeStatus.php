<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Enums;

enum BulkOvertimeStatus: string
{
    case DRAFT = 'draft';
    case PUBLISHED = 'published';
    case COMPLETED = 'completed';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Konsep (Draft)',
            self::PUBLISHED => 'Diterbitkan (Aktif)',
            self::COMPLETED => 'Selesai Terlaksana',
            self::CANCELLED => 'Dibatalkan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::DRAFT => 'gray',
            self::PUBLISHED => 'blue',
            self::COMPLETED => 'green',
            self::CANCELLED => 'rose',
        };
    }
}
