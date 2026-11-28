<?php

declare(strict_types=1);

namespace App\Domain\Contract\Actions;

use App\Domain\Contract\Enums\ContractStatus;
use App\Domain\Contract\Models\EmployeeContract;
use App\Domain\Employee\Enums\EmploymentStatus;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ExtendContractAction
{
    public function execute(EmployeeContract $contract, array $data): EmployeeContract
    {
        if ($contract->status !== ContractStatus::ACTIVE) {
            throw ValidationException::withMessages([
                'contract' => 'Hanya kontrak aktif yang dapat diperpanjang.',
            ]);
        }

        $startDate = CarbonImmutable::parse($data['new_start_date'])->toDateString();
        $endDate = CarbonImmutable::parse($data['new_end_date'])->toDateString();

        if (CarbonImmutable::parse($endDate)->lte(CarbonImmutable::parse($startDate))) {
            throw ValidationException::withMessages([
                'new_end_date' => 'Tanggal berakhir perpanjangan harus lebih besar dari tanggal mulai.',
            ]);
        }

        $newSalary = isset($data['new_base_salary']) && $data['new_base_salary'] !== ''
            ? (float) $data['new_base_salary']
            : (float) $contract->base_salary;

        $newSequence = $contract->sequence_number + 1;

        $createAction = new CreateContractAction;

        return DB::transaction(function () use ($contract, $startDate, $endDate, $newSalary, $newSequence, $data, $createAction) {
            // Tutup kontrak lama sebagai RENEWED
            $contract->update([
                'status' => ContractStatus::RENEWED,
            ]);

            // Buat baris kontrak baru
            return $createAction->execute($contract->employee, [
                'contract_type' => EmploymentStatus::CONTRACT->value,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'sequence_number' => $newSequence,
                'base_salary' => $newSalary,
                'notes' => $data['notes'] ?? 'Perpanjangan kontrak ke-'.$newSequence,
            ]);
        });
    }
}
