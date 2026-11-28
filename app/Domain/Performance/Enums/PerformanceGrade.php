<?php

declare(strict_types=1);

namespace App\Domain\Performance\Enums;

enum PerformanceGrade: string
{
    case A = 'A';
    case B = 'B';
    case C = 'C';
    case D = 'D';

    public function label(): string
    {
        return match ($this) {
            self::A => 'Istimewa (Exceeds Expectations)',
            self::B => 'Baik (Meets Expectations)',
            self::C => 'Cukup (Needs Improvement)',
            self::D => 'Kurang (Unsatisfactory)',
        };
    }

    public static function fromScore(float $score): self
    {
        if ($score >= 85.0) {
            return self::A;
        }
        if ($score >= 70.0) {
            return self::B;
        }
        if ($score >= 55.0) {
            return self::C;
        }

        return self::D;
    }
}
