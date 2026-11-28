<?php

declare(strict_types=1);

namespace App\Domain\Contract\Actions;

use App\Domain\Contract\Enums\ContractStatus;
use App\Domain\Contract\Models\EmployeeContract;
use Illuminate\Validation\ValidationException;

class TerminateContractAction
{
    public function execute(
        EmployeeContract $contract,
        string $status = 'completed',
        ?float $compensationAmount = null,
        ?string $notes = null
    ): EmployeeContract {
        if ($contract->status !== ContractStatus::ACTIVE) {
            throw ValidationException::withMessages([
                'contract' => 'Kontrak ini sudah tidak aktif.',
            ]);
        }

        $nextStatus = $status === 'terminated'
            ? ContractStatus::TERMINATED
            : ContractStatus::COMPLETED;

        $compensation = $compensationAmount !== null
            ? $compensationAmount
            : $contract->calculateEstimatedCompensation();

        $contract->update([
            'status' => $nextStatus,
            'compensation_amount' => $compensation,
            'notes' => $notes ? trim($notes) : $contract->notes,
        ]);

        return $contract->fresh(['employee', 'company']);
    }
}
