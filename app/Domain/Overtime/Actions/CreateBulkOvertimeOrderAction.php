<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Department;
use App\Domain\Overtime\Enums\BulkOvertimeStatus;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\BulkOvertimeEmployee;
use App\Domain\Overtime\Models\BulkOvertimeOrder;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Overtime\Models\OvertimeProject;
use App\Domain\Overtime\Support\OvertimeRateCalculator;
use App\Domain\Payroll\Models\EmployeeSalary;
use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CreateBulkOvertimeOrderAction
{
    /**
     * @param array<string, mixed> $data
     */
    public function execute(array $data, User $creator): BulkOvertimeOrder
    {
        if (empty($data['employee_ids']) || ! is_array($data['employee_ids'])) {
            throw ValidationException::withMessages([
                'employee_ids' => 'Daftar karyawan yang ditugaskan wajib dipilih minimal 1 orang.',
            ]);
        }

        $companyId = $data['company_id'] ?? $creator->employee?->company_id;
        $date = CarbonImmutable::parse($data['date']);

        // Kalkulasi durasi lembur
        $startTime = Carbon::parse($data['start_time']);
        $endTime = Carbon::parse($data['end_time']);
        if ($endTime->lessThanOrEqualTo($startTime)) {
            $endTime->addDay();
        }
        $durationMinutes = (int) $startTime->diffInMinutes($endTime);
        $durationHours = round($durationMinutes / 60.0, 2);

        $isHoliday = (bool) ($data['is_holiday'] ?? false);
        $compensationType = isset($data['compensation_type'])
            ? OvertimeCompensationType::from($data['compensation_type'])
            : OvertimeCompensationType::PAID;

        // Nomor Surat Perintah Lembur Resmi
        $orderNumber = $this->generateOrderNumber($companyId, $data['department_id'] ?? null, $date);

        return DB::transaction(function () use (
            $data,
            $creator,
            $companyId,
            $date,
            $durationMinutes,
            $durationHours,
            $isHoliday,
            $compensationType,
            $orderNumber
        ) {
            $project = null;
            if (! empty($data['project_id'])) {
                $project = OvertimeProject::find($data['project_id']);
            }

            $multiplierHours = OvertimeRateCalculator::calculateMultiplier($durationMinutes, $isHoliday);

            $order = BulkOvertimeOrder::create([
                'company_id' => $companyId,
                'department_id' => $data['department_id'] ?? null,
                'project_id' => $project?->id,
                'created_by' => $creator->id,
                'order_number' => $orderNumber,
                'title' => $data['title'],
                'reason' => $data['reason'],
                'date' => $date->toDateString(),
                'start_time' => $data['start_time'],
                'end_time' => $data['end_time'],
                'duration_minutes' => $durationMinutes,
                'is_holiday' => $isHoliday,
                'compensation_type' => $compensationType,
                'status' => BulkOvertimeStatus::PUBLISHED,
                'total_employees' => count($data['employee_ids']),
                'total_hours' => round($durationHours * count($data['employee_ids']), 2),
                'total_estimated_cost' => 0,
                'notes' => $data['notes'] ?? null,
            ]);

            $totalEstimatedCost = 0.0;

            foreach ($data['employee_ids'] as $empId) {
                $employee = Employee::findOrFail($empId);

                // Hitung hourly rate dan calculated amount
                $salary = EmployeeSalary::where('employee_id', $employee->id)->first();
                $fixedWages = $salary ? ((float) $salary->basic_salary + (float) $salary->fixed_allowance) : 5000000.0;
                $hourlyRate = OvertimeRateCalculator::calculateHourlyRate($fixedWages);
                $calculatedAmount = $compensationType === OvertimeCompensationType::PAID
                    ? OvertimeRateCalculator::calculateAmount($multiplierHours, $hourlyRate)
                    : 0.0;

                $totalEstimatedCost += $calculatedAmount;

                // Buat record Overtime individual (otomatis Approved karena penugasan resmi pimpinan)
                $overtime = Overtime::create([
                    'employee_id' => $employee->id,
                    'date' => $date->toDateString(),
                    'start_time' => $data['start_time'],
                    'end_time' => $data['end_time'],
                    'duration_minutes' => $durationMinutes,
                    'is_holiday' => $isHoliday,
                    'multiplier_hours' => $multiplierHours,
                    'hourly_rate' => $hourlyRate,
                    'calculated_amount' => $calculatedAmount,
                    'compensation_type' => $compensationType,
                    'reason' => "SPL Massal: {$order->title} - {$order->reason}",
                    'status' => OvertimeStatus::APPROVED,
                    'approved_by' => $creator->id,
                    'approved_at' => Carbon::now(),
                    'bulk_overtime_order_id' => $order->id,
                    'overtime_project_id' => $project?->id,
                ]);

                // Buat relasi pivot
                BulkOvertimeEmployee::create([
                    'bulk_overtime_order_id' => $order->id,
                    'employee_id' => $employee->id,
                    'overtime_id' => $overtime->id,
                    'status' => 'assigned',
                ]);
            }

            // Perbarui total biaya pada order
            $order->update([
                'total_estimated_cost' => round($totalEstimatedCost, 2),
            ]);

            // Perbarui akumulasi pemakaian pada proyek
            if ($project) {
                $project->increment('used_hours', $order->total_hours);
                $project->increment('used_amount', $order->total_estimated_cost);
            }

            return $order->fresh(['assignedEmployees.employee', 'project', 'department']);
        });
    }

    private function generateOrderNumber(?int $companyId, ?int $departmentId, CarbonImmutable $date): string
    {
        $deptCode = 'ALL';
        if ($departmentId) {
            $department = Department::find($departmentId);
            if ($department && ! empty($department->code)) {
                $deptCode = strtoupper($department->code);
            }
        }

        $year = $date->year;
        $month = $date->month;
        $romanMonth = $this->toRoman($month);

        $countThisYear = BulkOvertimeOrder::whereYear('date', $year)->count() + 1;
        $seq = str_pad((string) $countThisYear, 3, '0', STR_PAD_LEFT);

        return "{$seq}/SPL-MASSAL/{$deptCode}/PH/{$romanMonth}/{$year}";
    }

    private function toRoman(int $number): string
    {
        $map = [
            12 => 'XII', 11 => 'XI', 10 => 'X', 9 => 'IX',
            8 => 'VIII', 7 => 'VII', 6 => 'VI', 5 => 'V',
            4 => 'IV', 3 => 'III', 2 => 'II', 1 => 'I',
        ];

        return $map[$number] ?? 'I';
    }
}
