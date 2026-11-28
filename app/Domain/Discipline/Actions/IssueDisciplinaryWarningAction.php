<?php

declare(strict_types=1);

namespace App\Domain\Discipline\Actions;

use App\Domain\Discipline\Enums\DisciplinaryStatus;
use App\Domain\Discipline\Enums\ViolationCategory;
use App\Domain\Discipline\Enums\WarningLevel;
use App\Domain\Discipline\Models\DisciplinaryWarning;
use App\Domain\Employee\Models\Employee;
use App\Models\User;
use Carbon\CarbonImmutable;

class IssueDisciplinaryWarningAction
{
    public function execute(Employee $employee, User $issuer, array $data): DisciplinaryWarning
    {
        $warningLevel = WarningLevel::from($data['warning_level']);
        $category = ViolationCategory::from($data['violation_category']);

        $issuedDate = CarbonImmutable::parse($data['issued_date'] ?? 'now');
        $incidentDate = CarbonImmutable::parse($data['incident_date']);
        $validUntil = $issuedDate->addMonths(6)->toDateString();

        $letterNumber = isset($data['warning_letter_number']) && trim($data['warning_letter_number']) !== ''
            ? trim($data['warning_letter_number'])
            : $this->generateLetterNumber($employee->company_id, $warningLevel, $issuedDate);

        return DisciplinaryWarning::create([
            'company_id' => $employee->company_id,
            'employee_id' => $employee->id,
            'issuer_id' => $issuer->id,
            'warning_letter_number' => $letterNumber,
            'warning_level' => $warningLevel,
            'violation_category' => $category,
            'incident_date' => $incidentDate->toDateString(),
            'issued_date' => $issuedDate->toDateString(),
            'valid_until' => $validUntil,
            'subject' => trim($data['subject']),
            'description' => trim($data['description']),
            'improvement_plan' => isset($data['improvement_plan']) && trim($data['improvement_plan']) !== ''
                ? trim($data['improvement_plan'])
                : null,
            'status' => DisciplinaryStatus::ACTIVE,
        ]);
    }

    private function generateLetterNumber(int $companyId, WarningLevel $level, CarbonImmutable $issuedDate): string
    {
        $romanMonths = [
            1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV', 5 => 'V', 6 => 'VI',
            7 => 'VII', 8 => 'VIII', 9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII',
        ];

        $romanMonth = $romanMonths[$issuedDate->month] ?? 'I';
        $year = $issuedDate->year;

        $count = DisciplinaryWarning::where('company_id', $companyId)
            ->whereYear('issued_date', $year)
            ->count() + 1;

        return sprintf('%03d/%s/HRD-PH/%s/%d', $count, $level->shortCode(), $romanMonth, $year);
    }
}
