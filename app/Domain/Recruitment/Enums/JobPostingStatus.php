<?php

declare(strict_types=1);

namespace App\Domain\Recruitment\Enums;

enum JobPostingStatus: string
{
    case DRAFT = 'draft';
    case PUBLISHED = 'published';
    case CLOSED = 'closed';

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'Draf Lowongan',
            self::PUBLISHED => 'Sedang Dibuka',
            self::CLOSED => 'Sudah Ditutup',
        };
    }

    public function badgeVariant(): string
    {
        return match ($this) {
            self::DRAFT => 'neutral',
            self::PUBLISHED => 'success',
            self::CLOSED => 'danger',
        };
    }
}
