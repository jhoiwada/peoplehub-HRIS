<?php

declare(strict_types=1);

namespace App\Domain\Training\Enums;

enum TrainingType: string
{
    case INTERNAL = 'internal';
    case EXTERNAL = 'external';
    case CERTIFICATION = 'certification';

    public function label(): string
    {
        return match ($this) {
            self::INTERNAL => 'Pelatihan Internal',
            self::EXTERNAL => 'Pelatihan / Seminar Eksternal',
            self::CERTIFICATION => 'Sertifikasi Profesi',
        };
    }
}
