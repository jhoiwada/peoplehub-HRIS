<?php

declare(strict_types=1);

namespace App\Domain\Contract\Enums;

enum ContractStatus: string
{
    case ACTIVE = 'active';
    case RENEWED = 'renewed';
    case PROMOTED = 'promoted';
    case COMPLETED = 'completed';
    case TERMINATED = 'terminated';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'Sedang Berjalan',
            self::RENEWED => 'Diperpanjang',
            self::PROMOTED => 'Diangkat PKWTT Tetap',
            self::COMPLETED => 'Selesai Kontrak',
            self::TERMINATED => 'Diakhiri Lebih Awal',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::ACTIVE => 'success',
            self::RENEWED => 'info',
            self::PROMOTED => 'success',
            self::COMPLETED => 'neutral',
            self::TERMINATED => 'danger',
        };
    }
}
