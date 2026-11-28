<?php

declare(strict_types=1);

namespace App\Domain\Leave\Enums;

enum LeaveRequestStatus: string
{
    case PENDING = 'pending';
    case APPROVED_BY_MANAGER = 'approved_by_manager';
    case APPROVED = 'approved';
    case REJECTED = 'rejected';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Menunggu Persetujuan Atasan',
            self::APPROVED_BY_MANAGER => 'Disetujui Manajer (Menunggu HR)',
            self::APPROVED => 'Disetujui',
            self::REJECTED => 'Ditolak',
            self::CANCELLED => 'Dibatalkan',
        };
    }
}
