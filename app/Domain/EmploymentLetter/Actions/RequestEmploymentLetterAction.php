<?php

declare(strict_types=1);

namespace App\Domain\EmploymentLetter\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\EmploymentLetter\Enums\LetterStatus;
use App\Domain\EmploymentLetter\Enums\LetterType;
use App\Domain\EmploymentLetter\Models\EmploymentLetter;
use Illuminate\Validation\ValidationException;

class RequestEmploymentLetterAction
{
    public function execute(
        Employee $employee,
        LetterType $letterType,
        string $purpose,
        ?string $notes = null
    ): EmploymentLetter {
        $hasPending = EmploymentLetter::where('employee_id', $employee->id)
            ->where('letter_type', $letterType)
            ->where('status', LetterStatus::PENDING)
            ->exists();

        if ($hasPending) {
            throw ValidationException::withMessages([
                'letter_type' => 'Anda masih memiliki permohonan surat jenis ini yang sedang menunggu persetujuan.',
            ]);
        }

        return EmploymentLetter::create([
            'company_id' => $employee->company_id,
            'employee_id' => $employee->id,
            'letter_type' => $letterType,
            'status' => LetterStatus::PENDING,
            'purpose' => trim($purpose),
            'notes' => $notes ? trim($notes) : null,
        ]);
    }
}
