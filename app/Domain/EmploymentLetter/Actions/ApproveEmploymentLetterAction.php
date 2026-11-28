<?php

declare(strict_types=1);

namespace App\Domain\EmploymentLetter\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\EmploymentLetter\Enums\LetterStatus;
use App\Domain\EmploymentLetter\Models\EmploymentLetter;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class ApproveEmploymentLetterAction
{
    public function execute(
        EmploymentLetter $letter,
        User $approver,
        ?string $letterNumber = null,
        ?string $issuedAt = null,
        ?Employee $signer = null
    ): EmploymentLetter {
        if ($letter->status !== LetterStatus::PENDING) {
            throw ValidationException::withMessages([
                'status' => 'Surat keterangan ini sudah diproses sebelumnya.',
            ]);
        }

        $issuedDate = $issuedAt ? CarbonImmutable::parse($issuedAt) : CarbonImmutable::now();

        if (empty($letterNumber)) {
            $letterNumber = $this->generateOfficialNumber($letter, $issuedDate);
        }

        $signerName = $signer?->full_name;
        $signerPosition = $signer?->position?->name;

        if (! $signerName) {
            $signerName = $approver->employee?->full_name ?? $approver->name;
            $signerPosition = $approver->employee?->position?->name ?? 'HR Manager';
        }

        $letter->update([
            'status' => LetterStatus::APPROVED,
            'letter_number' => $letterNumber,
            'issued_at' => $issuedDate->toDateString(),
            'signer_employee_id' => $signer?->id ?? $approver->employee_id,
            'signer_name' => $signerName,
            'signer_position' => $signerPosition,
            'approved_by' => $approver->id,
            'approved_at' => CarbonImmutable::now(),
            'rejected_by' => null,
            'rejected_at' => null,
            'rejection_reason' => null,
        ]);

        return $letter->fresh(['company', 'employee', 'signer', 'approver']);
    }

    private function generateOfficialNumber(EmploymentLetter $letter, CarbonImmutable $date): string
    {
        $year = $date->year;
        $month = $date->month;
        $romanMonth = $this->toRomanMonth($month);
        $typeCode = $letter->letter_type->code();

        $count = EmploymentLetter::where('company_id', $letter->company_id)
            ->whereYear('issued_at', $year)
            ->whereNotNull('letter_number')
            ->count() + 1;

        return sprintf('%03d/HR-PH/%s/%s/%d', $count, $typeCode, $romanMonth, $year);
    }

    private function toRomanMonth(int $month): string
    {
        $map = [
            1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV',
            5 => 'V', 6 => 'VI', 7 => 'VII', 8 => 'VIII',
            9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII',
        ];

        return $map[$month] ?? 'I';
    }
}
