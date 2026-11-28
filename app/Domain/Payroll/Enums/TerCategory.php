<?php

declare(strict_types=1);

namespace App\Domain\Payroll\Enums;

enum TerCategory: string
{
    case A = 'A';
    case B = 'B';
    case C = 'C';

    public static function fromPtkp(string $ptkp): self
    {
        $normalized = strtoupper(trim($ptkp));

        return match ($normalized) {
            'TK/0', 'TK/1', 'K/0' => self::A,
            'TK/2', 'TK/3', 'K/1', 'K/2' => self::B,
            'K/3' => self::C,
            default => self::A,
        };
    }
}
