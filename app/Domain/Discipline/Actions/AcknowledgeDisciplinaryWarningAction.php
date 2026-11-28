<?php

declare(strict_types=1);

namespace App\Domain\Discipline\Actions;

use App\Domain\Discipline\Models\DisciplinaryWarning;
use App\Domain\Employee\Models\Employee;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

class AcknowledgeDisciplinaryWarningAction
{
    public function execute(DisciplinaryWarning $warning, Employee $employee, ?string $employeeNotes = null): DisciplinaryWarning
    {
        if ($warning->employee_id !== $employee->id) {
            throw ValidationException::withMessages([
                'employee' => 'Anda tidak memiliki wewenang untuk menandatangani surat peringatan ini.',
            ]);
        }

        if ($warning->isAcknowledged()) {
            throw ValidationException::withMessages([
                'status' => 'Surat peringatan ini telah Anda konfirmasi sebelumnya.',
            ]);
        }

        $warning->update([
            'acknowledged_at' => CarbonImmutable::now(),
            'employee_notes' => $employeeNotes ? trim($employeeNotes) : null,
        ]);

        return $warning->fresh(['employee', 'issuer']);
    }
}
