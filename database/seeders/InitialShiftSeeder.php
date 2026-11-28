<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Attendance\Models\Shift;
use App\Domain\Organization\Models\Company;
use Illuminate\Database\Seeder;

class InitialShiftSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::where('name', 'PeopleHub Digital')->firstOrFail();

        // 1. Shift Reguler Kantor
        Shift::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SH-REG'],
            [
                'name' => 'Jam Kerja Reguler (Office Hours)',
                'start_time' => '08:30:00',
                'end_time' => '17:30:00',
                'is_overnight' => false,
                'break_minutes' => 60,
                'late_tolerance_min' => 15,
                'early_leave_tolerance_min' => 0,
                'is_active' => true,
            ]
        );

        // 2. Shift Pagi Operasional
        Shift::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SH-MRN'],
            [
                'name' => 'Shift Pagi (Early Shift)',
                'start_time' => '07:00:00',
                'end_time' => '15:30:00',
                'is_overnight' => false,
                'break_minutes' => 45,
                'late_tolerance_min' => 10,
                'early_leave_tolerance_min' => 0,
                'is_active' => true,
            ]
        );

        // 3. Shift Sore Operasional
        Shift::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SH-EVE'],
            [
                'name' => 'Shift Sore (Evening Shift)',
                'start_time' => '15:00:00',
                'end_time' => '23:30:00',
                'is_overnight' => false,
                'break_minutes' => 45,
                'late_tolerance_min' => 10,
                'early_leave_tolerance_min' => 0,
                'is_active' => true,
            ]
        );
    }
}
