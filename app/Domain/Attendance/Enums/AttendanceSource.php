<?php

declare(strict_types=1);

namespace App\Domain\Attendance\Enums;

enum AttendanceSource: string
{
    case WEB = 'web';
    case MOBILE = 'mobile';
    case MACHINE = 'machine';
    case CORRECTION = 'correction';
}
