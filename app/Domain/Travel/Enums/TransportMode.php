<?php

declare(strict_types=1);

namespace App\Domain\Travel\Enums;

enum TransportMode: string
{
    case PLANE = 'plane';
    case TRAIN = 'train';
    case BUS = 'bus';
    case COMPANY_CAR = 'company_car';
    case RENTAL_CAR = 'rental_car';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::PLANE => 'Pesawat Terbang',
            self::TRAIN => 'Kereta Api',
            self::BUS => 'Bus / Travel',
            self::COMPANY_CAR => 'Kendaraan Operasional Kantor',
            self::RENTAL_CAR => 'Kendaraan Sewa / Rental',
            self::OTHER => 'Transportasi Lainnya',
        };
    }
}
