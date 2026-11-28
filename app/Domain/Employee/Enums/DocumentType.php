<?php

declare(strict_types=1);

namespace App\Domain\Employee\Enums;

enum DocumentType: string
{
    case KTP = 'ktp';
    case NPWP = 'npwp';
    case KK = 'kk';
    case DIPLOMA = 'diploma';
    case CONTRACT = 'contract';
    case CERTIFICATE = 'certificate';
    case OTHER = 'other';
}
