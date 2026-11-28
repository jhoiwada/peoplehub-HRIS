<?php

declare(strict_types=1);

namespace App\Domain\Reimbursement\Enums;

enum ReimbursementStatus: string
{
    case PENDING = 'pending';
    case APPROVED_BY_MANAGER = 'approved_by_manager';
    case APPROVED = 'approved';
    case REJECTED = 'rejected';
    case PAID = 'paid';

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'Menunggu Persetujuan Atasan',
            self::APPROVED_BY_MANAGER => 'Disetujui Manajer (Menunggu Finance)',
            self::APPROVED => 'Disetujui (Siap Dicairkan)',
            self::REJECTED => 'Ditolak',
            self::PAID => 'Telah Dicairkan',
        };
    }
}
