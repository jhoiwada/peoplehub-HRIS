<?php

declare(strict_types=1);

namespace App\Domain\Asset\Enums;

enum AssetCategory: string
{
    case LAPTOP = 'laptop';
    case MONITOR = 'monitor';
    case PHONE = 'phone';
    case VEHICLE = 'vehicle';
    case ACCESSORY = 'accessory';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::LAPTOP => 'Laptop / Komputer',
            self::MONITOR => 'Monitor & Layar',
            self::PHONE => 'Smartphone / Tablet Operasional',
            self::VEHICLE => 'Kendaraan Dinas',
            self::ACCESSORY => 'Aksesoris IT & Token',
            self::OTHER => 'Perlengkapan Lainnya',
        };
    }
}
