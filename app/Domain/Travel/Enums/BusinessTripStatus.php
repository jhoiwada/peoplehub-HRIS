<?php

declare(strict_types=1);

namespace App\Domain\Travel\Enums;

enum BusinessTripStatus: string
{
    case DRAFT = 'draft';
    case PENDING_MANAGER = 'pending_manager';
    case PENDING_HR_FINANCE = 'pending_hr_finance';
    case APPROVED = 'approved';
    case REJECTED = 'rejected';
    case SETTLED = 'settled';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Draf Pengajuan',
            self::PENDING_MANAGER => 'Menunggu Review Manager',
            self::PENDING_HR_FINANCE => 'Menunggu Approval Finance',
            self::APPROVED => 'Disetujui (SPPD Terbit)',
            self::REJECTED => 'Ditolak',
            self::SETTLED => 'Selesai & Dipertanggungjawabkan',
            self::CANCELLED => 'Dibatalkan',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::DRAFT => 'gray',
            self::PENDING_MANAGER => 'amber',
            self::PENDING_HR_FINANCE => 'indigo',
            self::APPROVED => 'emerald',
            self::REJECTED => 'rose',
            self::SETTLED => 'blue',
            self::CANCELLED => 'slate',
        };
    }
}
