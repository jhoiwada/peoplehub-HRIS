<?php

declare(strict_types=1);

namespace App\Domain\Performance\Enums;

enum PeriodStatus: string
{
    case DRAFT = 'draft';
    case ACTIVE = 'active';
    case CLOSED = 'closed';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Draf',
            self::ACTIVE => 'Aktif Berjalan',
            self::CLOSED => 'Ditutup',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::DRAFT => 'neutral',
            self::ACTIVE => 'success',
            self::CLOSED => 'danger',
        };
    }
}
