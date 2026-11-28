<?php

namespace App\Domain\Audit\Enums;

enum AuditLogName: string
{
    case AUTH = 'auth';
    case EMPLOYEE = 'employee';
    case PAYROLL = 'payroll';
    case CONTRACT = 'contract';
    case DISCIPLINE = 'discipline';
    case SYSTEM = 'system';

    public function label(): string
    {
        return match ($this) {
            self::AUTH => 'Autentikasi & Akun',
            self::EMPLOYEE => 'Karyawan & Profil',
            self::PAYROLL => 'Penggajian & Finansial',
            self::CONTRACT => 'Kontrak Kerja',
            self::DISCIPLINE => 'Disiplin & Sanksi',
            self::SYSTEM => 'Sistem & Konfigurasi',
        };
    }
}
