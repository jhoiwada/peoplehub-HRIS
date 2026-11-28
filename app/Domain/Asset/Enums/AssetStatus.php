<?php

declare(strict_types=1);

namespace App\Domain\Asset\Enums;

enum AssetStatus: string
{
    case AVAILABLE = 'available';
    case ASSIGNED = 'assigned';
    case MAINTENANCE = 'maintenance';
    case DISPOSED = 'disposed';

    public function label(): string
    {
        return match ($this) {
            self::AVAILABLE => 'Tersedia di Gudang',
            self::ASSIGNED => 'Sedang Digunakan',
            self::MAINTENANCE => 'Dalam Perbaikan',
            self::DISPOSED => 'Dihapus / Afkir',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::AVAILABLE => 'success',
            self::ASSIGNED => 'info',
            self::MAINTENANCE => 'warning',
            self::DISPOSED => 'neutral',
        };
    }
}
