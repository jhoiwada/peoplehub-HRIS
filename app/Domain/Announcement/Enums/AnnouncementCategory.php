<?php

declare(strict_types=1);

namespace App\Domain\Announcement\Enums;

enum AnnouncementCategory: string
{
    case GENERAL = 'general';
    case POLICY = 'policy';
    case HOLIDAY = 'holiday';
    case EVENT = 'event';
    case URGENT = 'urgent';

    public function label(): string
    {
        return match ($this) {
            self::GENERAL => 'Umum',
            self::POLICY => 'Kebijakan Perusahaan',
            self::HOLIDAY => 'Hari Libur & Cuti Bersama',
            self::EVENT => 'Kegiatan & Acara',
            self::URGENT => 'Penting & Mendesak',
        };
    }
}
