<?php

declare(strict_types=1);

namespace App\Domain\Employee\Actions;

use App\Domain\Employee\Enums\ChangeRequestStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Employee\Models\EmployeeChangeRequest;
use Illuminate\Validation\ValidationException;

class SubmitEmployeeChangeRequestAction
{
    public const ALLOWED_FIELDS = [
        'phone',
        'email_personal',
        'address_domicile',
        'address_ktp',
        'bank_name',
        'bank_account_no',
        'bank_account_name',
    ];

    public function execute(
        Employee $employee,
        array $proposedData,
        ?string $reason = null
    ): EmployeeChangeRequest {
        $hasPending = EmployeeChangeRequest::where('employee_id', $employee->id)
            ->where('status', ChangeRequestStatus::PENDING)
            ->exists();

        if ($hasPending) {
            throw ValidationException::withMessages([
                'status' => 'Anda masih memiliki permohonan perubahan data yang sedang menunggu verifikasi HR.',
            ]);
        }

        $filteredProposed = [];
        $currentData = [];
        $hasAnyChange = false;

        foreach (self::ALLOWED_FIELDS as $field) {
            if (array_key_exists($field, $proposedData)) {
                $newVal = trim((string) ($proposedData[$field] ?? ''));
                $oldVal = trim((string) ($employee->{$field} ?? ''));

                $filteredProposed[$field] = $newVal !== '' ? $newVal : null;
                $currentData[$field] = $oldVal !== '' ? $oldVal : null;

                if ($filteredProposed[$field] !== $currentData[$field]) {
                    $hasAnyChange = true;
                }
            }
        }

        if (! $hasAnyChange) {
            throw ValidationException::withMessages([
                'proposed_data' => 'Tidak ditemukan perbedaan antara data baru dengan data profil Anda saat ini.',
            ]);
        }

        return EmployeeChangeRequest::create([
            'company_id' => $employee->company_id,
            'employee_id' => $employee->id,
            'current_data_json' => $currentData,
            'proposed_data_json' => $filteredProposed,
            'reason' => $reason ? trim($reason) : null,
            'status' => ChangeRequestStatus::PENDING,
        ]);
    }
}
