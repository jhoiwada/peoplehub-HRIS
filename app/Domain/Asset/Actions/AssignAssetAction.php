<?php

declare(strict_types=1);

namespace App\Domain\Asset\Actions;

use App\Domain\Asset\Enums\AssetStatus;
use App\Domain\Asset\Models\AssetAssignment;
use App\Domain\Asset\Models\CompanyAsset;
use App\Domain\Employee\Models\Employee;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AssignAssetAction
{
    public function execute(
        CompanyAsset $asset,
        Employee $employee,
        User $assignedBy,
        ?string $assignedDate = null,
        ?string $notes = null
    ): CompanyAsset {
        if ($asset->status !== AssetStatus::AVAILABLE) {
            throw ValidationException::withMessages([
                'status' => 'Aset ini sedang tidak tersedia untuk dipinjamkan (Status: '.$asset->status->label().').',
            ]);
        }

        return DB::transaction(function () use ($asset, $employee, $assignedBy, $assignedDate, $notes) {
            $date = $assignedDate ? CarbonImmutable::parse($assignedDate)->toDateString() : CarbonImmutable::now()->toDateString();

            $asset->update([
                'status' => AssetStatus::ASSIGNED,
                'current_employee_id' => $employee->id,
                'assigned_date' => $date,
            ]);

            AssetAssignment::create([
                'asset_id' => $asset->id,
                'employee_id' => $employee->id,
                'assigned_by' => $assignedBy->id,
                'assigned_date' => $date,
                'initial_condition' => $asset->condition->value,
                'assignment_notes' => $notes ? trim($notes) : null,
            ]);

            return $asset->fresh(['currentHolder', 'assignments']);
        });
    }
}
