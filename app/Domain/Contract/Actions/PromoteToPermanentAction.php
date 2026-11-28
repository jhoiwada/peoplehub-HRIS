<?php

declare(strict_types=1);

namespace App\Domain\Contract\Actions;

use App\Domain\Contract\Enums\ContractStatus;
use App\Domain\Contract\Models\EmployeeContract;
use App\Domain\Employee\Enums\EmploymentStatus;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PromoteToPermanentAction
{
    public function execute(EmployeeContract $contract, array $data = []): EmployeeContract
    {
        if ($contract->status !== ContractStatus::ACTIVE) {
            throw ValidationException::withMessages([
                'contract' => 'Hanya kontrak aktif yang dapat dipromosikan ke Karyawan Tetap.',
            ]);
        }

        $effectiveDate = ! empty($data['effective_date'])
            ? CarbonImmutable::parse($data['effective_date'])->toDateString()
            : CarbonImmutable::now()->toDateString();

        $baseSalary = isset($data['base_salary']) && $data['base_salary'] !== ''
            ? (float) $data['base_salary']
            : (float) $contract->base_salary;

        $createAction = new CreateContractAction;

        return DB::transaction(function () use ($contract, $effectiveDate, $baseSalary, $data, $createAction) {
            $contract->update([
                'status' => ContractStatus::PROMOTED,
            ]);

            return $createAction->execute($contract->employee, [
                'contract_type' => EmploymentStatus::PERMANENT->value,
                'start_date' => $effectiveDate,
                'end_date' => null,
                'sequence_number' => 1,
                'base_salary' => $baseSalary,
                'notes' => $data['notes'] ?? 'Pengangkatan menjadi Karyawan Tetap (PKWTT)',
            ]);
        });
    }
}
