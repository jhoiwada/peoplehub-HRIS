<?php

declare(strict_types=1);

namespace App\Domain\Discipline\Enums;

enum DisciplinaryStatus: string
{
    case ACTIVE = 'active';
    case EXPIRED = 'expired';
    case REVOKED = 'revoked';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'Masih Berlaku',
            self::EXPIRED => 'Kedaluwarsa',
            self::REVOKED => 'Dicabut / Dibatalkan',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::ACTIVE => 'warning',
            self::EXPIRED => 'neutral',
            self::REVOKED => 'danger',
        };
    }
}
