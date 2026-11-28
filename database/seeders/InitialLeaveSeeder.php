<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Actions\AllocateAnnualLeaveAction;
use App\Domain\Leave\Models\LeaveType;
use App\Domain\Organization\Models\Company;
use Illuminate\Database\Seeder;

class InitialLeaveSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('name', 'PeopleHub Digital')->firstOrFail();

        $types = [
            [
                'company_id' => $company->id,
                'code' => 'ANNUAL',
                'name' => 'Cuti Tahunan',
                'days_allowed' => 12,
                'is_paid' => true,
                'requires_attachment' => false,
                'deducts_annual_balance' => true,
                'is_active' => true,
            ],
            [
                'company_id' => $company->id,
                'code' => 'SICK',
                'name' => 'Izin Sakit',
                'days_allowed' => 14,
                'is_paid' => true,
                'requires_attachment' => true,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ],
            [
                'company_id' => $company->id,
                'code' => 'MATERNITY',
                'name' => 'Cuti Melahirkan',
                'days_allowed' => 90,
                'is_paid' => true,
                'requires_attachment' => true,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ],
            [
                'company_id' => $company->id,
                'code' => 'MARRIAGE',
                'name' => 'Izin Pernikahan Karyawan',
                'days_allowed' => 3,
                'is_paid' => true,
                'requires_attachment' => false,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ],
            [
                'company_id' => $company->id,
                'code' => 'PATERNITY',
                'name' => 'Izin Istri Melahirkan / Keguguran',
                'days_allowed' => 2,
                'is_paid' => true,
                'requires_attachment' => false,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ],
            [
                'company_id' => $company->id,
                'code' => 'BEREAVEMENT',
                'name' => 'Cuti Duka Cita (Keluarga Inti)',
                'days_allowed' => 2,
                'is_paid' => true,
                'requires_attachment' => false,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ],
            [
                'company_id' => $company->id,
                'code' => 'UNPAID',
                'name' => 'Izin Tanpa Gaji (Unpaid Leave)',
                'days_allowed' => 30,
                'is_paid' => false,
                'requires_attachment' => false,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ],
        ];

        foreach ($types as $typeData) {
            LeaveType::updateOrCreate(
                [
                    'company_id' => $typeData['company_id'],
                    'code' => $typeData['code'],
                ],
                $typeData
            );
        }

        // Allocate 12 days annual leave for active employees for year 2026
        $allocateAction = new AllocateAnnualLeaveAction;
        $employees = Employee::where('company_id', $company->id)->get();

        foreach ($employees as $employee) {
            $allocateAction->execute(
                employee: $employee,
                year: 2026,
                days: 12.0,
                description: 'Alokasi hak cuti tahunan awal tahun 2026'
            );
        }
    }
}
