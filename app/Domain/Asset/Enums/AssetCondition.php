<?php

declare(strict_types=1);

namespace App\Domain\Asset\Enums;

enum AssetCondition: string
{
    case NEW = 'new';
    case GOOD = 'good';
    case FAIR = 'fair';
    case DAMAGED = 'damaged';

    public function label(): string
    {
        return match ($this) {
            self::NEW => 'Baru (Gress)',
            self::GOOD => 'Bagus / Prima',
            self::FAIR => 'Cukup (Ada Bekas Pemakaian)',
            self::DAMAGED => 'Rusak / Perlu Servis',
        };
    }
}
