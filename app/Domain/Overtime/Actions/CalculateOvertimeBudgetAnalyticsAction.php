<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Organization\Models\Department;
use App\Domain\Overtime\Enums\BulkOvertimeStatus;
use App\Domain\Overtime\Models\BulkOvertimeOrder;
use App\Domain\Overtime\Models\OvertimeProject;

class CalculateOvertimeBudgetAnalyticsAction
{
    /**
     * @return array<string, mixed>
     */
    public function execute(?int $companyId = null, ?int $year = null): array
    {
        $ordersQuery = BulkOvertimeOrder::query()->where('status', '!=', BulkOvertimeStatus::CANCELLED);
        $projectsQuery = OvertimeProject::query();

        if ($companyId) {
            $ordersQuery->where('company_id', $companyId);
            $projectsQuery->where('company_id', $companyId);
        }

        if ($year) {
            $ordersQuery->whereYear('date', $year);
        }

        $allOrders = $ordersQuery->get();
        $allProjects = $projectsQuery->with('department')->get();

        $totalOrders = $allOrders->count();
        $totalEmployeesAssigned = (int) $allOrders->sum('total_employees');
        $totalHours = (float) $allOrders->sum('total_hours');
        $totalEstimatedCost = (float) $allOrders->sum('total_estimated_cost');

        // Analisis Proyek
        $projectAnalytics = $allProjects->map(function (OvertimeProject $p) {
            $budgetHours = (float) $p->budget_hours;
            $usedHours = (float) $p->used_hours;
            $budgetAmount = (float) ($p->budget_amount ?? 0);
            $usedAmount = (float) $p->used_amount;
            $utilization = $budgetHours > 0 ? round(($usedHours / $budgetHours) * 100, 1) : 0.0;

            $warning = null;
            if ($utilization >= 100) {
                $warning = 'over_budget';
            } elseif ($utilization >= 80) {
                $warning = 'near_budget';
            }

            return [
                'id' => $p->id,
                'uuid' => $p->uuid,
                'code' => $p->code,
                'name' => $p->name,
                'department_name' => $p->department?->name ?? 'Lintas Departemen',
                'budget_hours' => $budgetHours,
                'used_hours' => $usedHours,
                'remaining_hours' => max(0.0, round($budgetHours - $usedHours, 2)),
                'utilization_pct' => $utilization,
                'budget_amount' => $budgetAmount,
                'used_amount' => $usedAmount,
                'status' => $p->status->value,
                'status_label' => $p->status->label(),
                'status_color' => $p->status->color(),
                'warning' => $warning,
            ];
        })->values()->all();

        $overBudgetCount = collect($projectAnalytics)->where('warning', 'over_budget')->count();
        $nearBudgetCount = collect($projectAnalytics)->where('warning', 'near_budget')->count();

        // Agregasi per Departemen
        $departments = Department::all();
        $departmentAggregates = [];

        foreach ($departments as $dept) {
            $deptOrders = $allOrders->where('department_id', $dept->id);
            if ($deptOrders->count() > 0) {
                $departmentAggregates[] = [
                    'department_id' => $dept->id,
                    'department_name' => $dept->name,
                    'order_count' => $deptOrders->count(),
                    'employee_count' => (int) $deptOrders->sum('total_employees'),
                    'total_hours' => round((float) $deptOrders->sum('total_hours'), 1),
                    'total_cost' => round((float) $deptOrders->sum('total_estimated_cost'), 2),
                ];
            }
        }

        return [
            'total_orders' => $totalOrders,
            'total_employees_assigned' => $totalEmployeesAssigned,
            'total_hours' => round($totalHours, 1),
            'total_estimated_cost' => round($totalEstimatedCost, 2),
            'over_budget_count' => $overBudgetCount,
            'near_budget_count' => $nearBudgetCount,
            'projects' => $projectAnalytics,
            'departments' => $departmentAggregates,
        ];
    }
}
