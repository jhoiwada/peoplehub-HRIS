<?php

declare(strict_types=1);

namespace App\Domain\Employee\Enums;

enum HistoryType: string
{
    case HIRE = 'hire';
    case PROMOTION = 'promotion';
    case TRANSFER = 'transfer';
    case STATUS_CHANGE = 'status_change';
    case RESIGN = 'resign';
}
