<?php

declare(strict_types=1);

namespace App\Domain\Performance\Enums;

enum AppraisalStatus: string
{
    case SELF_REVIEW = 'self_review';
    case MANAGER_REVIEW = 'manager_review';
    case COMPLETED = 'completed';

    public function label(): string
    {
        return match ($this) {
            self::SELF_REVIEW => 'Menunggu Self-Review',
            self::MANAGER_REVIEW => 'Menunggu Review Atasan',
            self::COMPLETED => 'Selesai',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::SELF_REVIEW => 'warning',
            self::MANAGER_REVIEW => 'info',
            self::COMPLETED => 'success',
        };
    }
}
