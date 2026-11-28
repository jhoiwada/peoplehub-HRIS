<?php

declare(strict_types=1);

namespace App\Domain\ExitInterview\Enums;

enum ExitReason: string
{
    case CAREER_GROWTH = 'career_growth';
    case COMPENSATION = 'compensation';
    case MANAGEMENT = 'management';
    case WORK_LIFE_BALANCE = 'work_life_balance';
    case CULTURE_ENVIRONMENT = 'culture_environment';
    case RELOCATION_PERSONAL = 'relocation_personal';
    case HEALTH = 'health';
    case FURTHER_EDUCATION = 'further_education';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::CAREER_GROWTH => 'Peluang Karir & Pengembangan Diri',
            self::COMPENSATION => 'Kompensasi & Paket Benefit',
            self::MANAGEMENT => 'Gaya Manajemen / Hubungan Kepemimpinan',
            self::WORK_LIFE_BALANCE => 'Keseimbangan Hidup & Beban Kerja',
            self::CULTURE_ENVIRONMENT => 'Budaya & Lingkungan Kerja',
            self::RELOCATION_PERSONAL => 'Pindah Domisili / Urusan Keluarga',
            self::HEALTH => 'Alasan Kesehatan',
            self::FURTHER_EDUCATION => 'Melanjutkan Pendidikan',
            self::OTHER => 'Alasan Lainnya',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::CAREER_GROWTH => 'indigo',
            self::COMPENSATION => 'emerald',
            self::MANAGEMENT => 'amber',
            self::WORK_LIFE_BALANCE => 'sky',
            self::CULTURE_ENVIRONMENT => 'purple',
            self::RELOCATION_PERSONAL => 'cyan',
            self::HEALTH => 'rose',
            self::FURTHER_EDUCATION => 'blue',
            self::OTHER => 'gray',
        };
    }
}
