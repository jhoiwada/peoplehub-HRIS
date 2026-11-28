<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Company;
use App\Domain\Payroll\Actions\CalculatePayrollPeriodAction;
use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Domain\Payroll\Models\EmployeeSalary;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Models\User;
use Illuminate\Database\Seeder;

class InitialSalarySeeder extends Seeder
{
    public function run(): void
    {
        $budi = Employee::where('employee_number', 'EMP-001')->first();
        if ($budi) {
            EmployeeSalary::firstOrCreate(
                ['employee_id' => $budi->id],
                [
                    'basic_salary' => 25000000,
                    'fixed_allowance' => 5000000,
                    'transport_allowance' => 1500000,
                    'meal_allowance' => 1000000,
                    'bpjs_health_active' => true,
                    'bpjs_tk_active' => true,
                ]
            );
        }

        $dewi = Employee::where('employee_number', 'EMP-002')->first();
        if ($dewi) {
            EmployeeSalary::firstOrCreate(
                ['employee_id' => $dewi->id],
                [
                    'basic_salary' => 15000000,
                    'fixed_allowance' => 2500000,
                    'transport_allowance' => 1000000,
                    'meal_allowance' => 750000,
                    'bpjs_health_active' => true,
                    'bpjs_tk_active' => true,
                ]
            );
        }

        $ahmad = Employee::where('employee_number', 'EMP-003')->first();
        if ($ahmad) {
            EmployeeSalary::firstOrCreate(
                ['employee_id' => $ahmad->id],
                [
                    'basic_salary' => 12000000,
                    'fixed_allowance' => 2000000,
                    'transport_allowance' => 1000000,
                    'meal_allowance' => 750000,
                    'bpjs_health_active' => true,
                    'bpjs_tk_active' => true,
                ]
            );
        }

        // Create sample period for November 2026
        $company = Company::where('name', 'PeopleHub Digital')->first();
        $adminUser = User::where('email', 'admin@peoplehub.local')->first();

        if ($company && $adminUser) {
            $period = PayrollPeriod::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'name' => 'Penggajian November 2026',
                ],
                [
                    'start_date' => '2026-11-01',
                    'end_date' => '2026-11-30',
                    'payment_date' => '2026-11-28',
                    'status' => PayrollPeriodStatus::DRAFT,
                ]
            );

            // Execute calculation action so seeded data has calculated payslips ready
            app(CalculatePayrollPeriodAction::class)->execute($period, $adminUser);
        }
    }
}
