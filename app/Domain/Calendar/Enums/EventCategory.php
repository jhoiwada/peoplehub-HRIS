<?php

namespace App\Domain\Calendar\Enums;

enum EventCategory: string
{
    case MEETING = 'meeting';
    case CELEBRATION = 'celebration';
    case TRAINING = 'training';
    case OUTING = 'outing';
    case DEADLINE = 'deadline';
    case GENERAL = 'general';

    public function label(): string
    {
        return match ($this) {
            self::MEETING => 'Rapat & Townhall',
            self::CELEBRATION => 'Perayaan & Acara',
            self::TRAINING => 'Pelatihan & Workshop',
            self::OUTING => 'Outing & Gathering',
            self::DEADLINE => 'Tenggat Waktu / Deadline',
            self::GENERAL => 'Umum',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::MEETING => 'blue',
            self::CELEBRATION => 'purple',
            self::TRAINING => 'amber',
            self::OUTING => 'emerald',
            self::DEADLINE => 'red',
            self::GENERAL => 'indigo',
        };
    }
}
