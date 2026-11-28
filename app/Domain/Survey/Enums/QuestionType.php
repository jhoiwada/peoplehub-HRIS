<?php

declare(strict_types=1);

namespace App\Domain\Survey\Enums;

enum QuestionType: string
{
    case SCALE_1_5 = 'scale_1_5';
    case SCALE_0_10 = 'scale_0_10';
    case TEXT = 'text';
    case BOOLEAN = 'boolean';

    public function label(): string
    {
        return match ($this) {
            self::SCALE_1_5 => 'Skala Likert (1 - 5)',
            self::SCALE_0_10 => 'Skala Rekomendasi eNPS (0 - 10)',
            self::TEXT => 'Uraian Umpan Balik (Text)',
            self::BOOLEAN => 'Pilihan Ya / Tidak',
        };
    }
}
