<?php

declare(strict_types=1);

namespace App\Domain\Contract\Actions;

use App\Domain\Contract\Enums\ContractStatus;
use App\Domain\Contract\Models\EmployeeContract;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Models\Employee;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class CreateContractAction
{
    public function execute(Employee $employee, array $data): EmployeeContract
    {
        $contractType = EmploymentStatus::from($data['contract_type'] ?? 'contract');
        $startDate = CarbonImmutable::parse($data['start_date'])->toDateString();
        $endDate = ! empty($data['end_date']) && $contractType !== EmploymentStatus::PERMANENT
            ? CarbonImmutable::parse($data['end_date'])->toDateString()
            : null;

        $sequence = (int) ($data['sequence_number'] ?? 1);
        $baseSalary = (float) ($data['base_salary'] ?? 0);

        $contractNumber = ! empty($data['contract_number'])
            ? trim($data['contract_number'])
            : $this->generateContractNumber($employee->company_id, $contractType, $sequence);

        return DB::transaction(function () use ($employee, $contractType, $sequence, $startDate, $endDate, $baseSalary, $contractNumber, $data) {
            $contract = EmployeeContract::create([
                'company_id' => $employee->company_id,
                'employee_id' => $employee->id,
                'contract_number' => $contractNumber,
                'contract_type' => $contractType,
                'sequence_number' => $sequence,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'base_salary' => $baseSalary,
                'status' => ContractStatus::ACTIVE,
                'notes' => isset($data['notes']) ? trim($data['notes']) : null,
            ]);

            $employee->update([
                'employment_status' => $contractType,
                'contract_start' => $startDate,
                'contract_end' => $endDate,
            ]);

            return $contract;
        });
    }

    private function generateContractNumber(int $companyId, EmploymentStatus $type, int $sequence): string
    {
        $typeCode = match ($type) {
            EmploymentStatus::PERMANENT => 'PKWTT',
            EmploymentStatus::CONTRACT => 'PKWT-'.$sequence,
            EmploymentStatus::PROBATION => 'PROB',
            EmploymentStatus::INTERN => 'INT',
        };

        $year = CarbonImmutable::now()->year;
        $count = EmployeeContract::where('company_id', $companyId)
            ->whereYear('created_at', $year)
            ->count() + 1;

        return sprintf('%03d/%s/HRD-PH/%d', $count, $typeCode, $year);
    }
}
