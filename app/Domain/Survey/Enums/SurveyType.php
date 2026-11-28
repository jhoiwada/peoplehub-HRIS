<?php

declare(strict_types=1);

namespace App\Domain\Survey\Enums;

enum SurveyType: string
{
    case ENGAGEMENT = 'engagement';
    case PULSE = 'pulse';
    case ENPS = 'enps';
    case ONBOARDING = 'onboarding';
    case TRAINING = 'training';

    public function label(): string
    {
        return match ($this) {
            self::ENGAGEMENT => 'Survei Keterikatan (Engagement)',
            self::PULSE => 'Survei Kilat (Pulse Survey)',
            self::ENPS => 'Employee Net Promoter Score (eNPS)',
            self::ONBOARDING => 'Evaluasi Karyawan Baru (Onboarding)',
            self::TRAINING => 'Evaluasi Pelatihan (Training Feedback)',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::ENGAGEMENT => 'blue',
            self::PULSE => 'amber',
            self::ENPS => 'purple',
            self::ONBOARDING => 'emerald',
            self::TRAINING => 'indigo',
        };
    }
}
