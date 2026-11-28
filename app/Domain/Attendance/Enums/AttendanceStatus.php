<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Enums;

enum AttendanceStatus: string
{
    case PRESENT = 'present';
    case LATE = 'late';
    case ABSENT = 'absent';
    case LEAVE = 'leave';
    case HOLIDAY = 'holiday';
    case OFF = 'off';
}
