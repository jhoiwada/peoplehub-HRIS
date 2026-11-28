<?php

declare(strict_types=1);

namespace App\Domain\Helpdesk\Enums;

enum TicketStatus: string
{
    case SUBMITTED = 'submitted';
    case ASSIGNED = 'assigned';
    case IN_INVESTIGATION = 'in_investigation';
    case WAITING_EMPLOYEE = 'waiting_employee';
    case RESOLVED = 'resolved';
    case CLOSED = 'closed';
    case REJECTED = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::SUBMITTED => 'Diajukan (Submitted)',
            self::ASSIGNED => 'Ditugaskan (Assigned)',
            self::IN_INVESTIGATION => 'Sedang Investigasi (In Investigation)',
            self::WAITING_EMPLOYEE => 'Menunggu Tanggapan Karyawan',
            self::RESOLVED => 'Selesai (Resolved)',
            self::CLOSED => 'Ditutup (Closed)',
            self::REJECTED => 'Ditolak (Rejected)',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::SUBMITTED => 'blue',
            self::ASSIGNED => 'indigo',
            self::IN_INVESTIGATION => 'amber',
            self::WAITING_EMPLOYEE => 'purple',
            self::RESOLVED => 'green',
            self::CLOSED => 'gray',
            self::REJECTED => 'red',
        };
    }
}
