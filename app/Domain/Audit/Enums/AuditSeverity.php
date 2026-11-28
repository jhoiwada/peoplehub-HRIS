<?php

namespace App\Domain\Audit\Enums;

enum AuditSeverity: string
{
    case INFO = 'info';
    case WARNING = 'warning';
    case CRITICAL = 'critical';

    public function label(): string
    {
        return match ($this) {
            self::INFO => 'Informasi',
            self::WARNING => 'Peringatan',
            self::CRITICAL => 'Kritis',
        };
    }
}
