<?php

declare(strict_types=1);

namespace App\Domain\Survey\Enums;

enum SurveyStatus: string
{
    case DRAFT = 'draft';
    case PUBLISHED = 'published';
    case CLOSED = 'closed';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Konsep (Draft)',
            self::PUBLISHED => 'Aktif (Published)',
            self::CLOSED => 'Ditutup (Closed)',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::DRAFT => 'gray',
            self::PUBLISHED => 'green',
            self::CLOSED => 'red',
        };
    }
}
