<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Enums;

enum TicketCategory: string
{
    case FACILITY = 'facility';
    case PAYROLL_BENEFIT = 'payroll_benefit';
    case HR_POLICY = 'hr_policy';
    case WORKPLACE_GRIEVANCE = 'workplace_grievance';
    case HARASSMENT_BULLYING = 'harassment_bullying';
    case FRAUD_ETHICS = 'fraud_ethics';
    case OTHER = 'other';

    public function label(): string
    {
        return match ($this) {
            self::FACILITY => 'Fasilitas & Sarana Kerja',
            self::PAYROLL_BENEFIT => 'Penggajian & Tunjangan (Payroll)',
            self::HR_POLICY => 'Kebijakan HR & Peraturan Kerja',
            self::WORKPLACE_GRIEVANCE => 'Keluhan Hubungan Kerja (Grievance)',
            self::HARASSMENT_BULLYING => 'Pelecehan / Perundungan (Harassment)',
            self::FRAUD_ETHICS => 'Kecurangan & Pelanggaran Etika (Whistleblowing)',
            self::OTHER => 'Lain-lain',
        };
    }

    public function isWhistleblowing(): bool
    {
        return in_array($this, [self::HARASSMENT_BULLYING, self::FRAUD_ETHICS], true);
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::FACILITY => 'slate',
            self::PAYROLL_BENEFIT => 'blue',
            self::HR_POLICY => 'indigo',
            self::WORKPLACE_GRIEVANCE => 'amber',
            self::HARASSMENT_BULLYING => 'rose',
            self::FRAUD_ETHICS => 'purple',
            self::OTHER => 'gray',
        };
    }
}
