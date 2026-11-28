<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class InitialOrganizationSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create main company
        $company = Company::create([
            'name' => 'PeopleHub Digital',
            'legal_name' => 'PT PeopleHub Digital Indonesia',
            'npwp' => '01.234.567.8-901.000',
            'address' => 'Jl. Jenderal Sudirman Kav. 52-53, Senayan, Jakarta Selatan',
            'phone' => '+62 21 555 1234',
            'timezone' => 'Asia/Jakarta',
            'is_active' => true,
        ]);

        // 2. Create branches with GPS geofencing
        $headOffice = Branch::create([
            'company_id' => $company->id,
            'code' => 'JKT-01',
            'name' => 'Kantor Pusat Jakarta',
            'address' => 'Sudirman Central Business District (SCBD), Jakarta Selatan',
            'latitude' => -6.2255880,
            'longitude' => 106.8081230,
            'geofence_radius_m' => 100,
            'timezone' => 'Asia/Jakarta',
            'is_active' => true,
        ]);

        $surabayaBranch = Branch::create([
            'company_id' => $company->id,
            'code' => 'SUB-01',
            'name' => 'Cabang Surabaya',
            'address' => 'Jl. Pemuda No. 31-37, Embong Kaliasin, Genteng, Surabaya',
            'latitude' => -7.2654320,
            'longitude' => 112.7489120,
            'geofence_radius_m' => 100,
            'timezone' => 'Asia/Jakarta',
            'is_active' => true,
        ]);

        // 3. Create departments with hierarchy
        $executive = Department::create([
            'company_id' => $company->id,
            'code' => 'EXEC',
            'name' => 'Executive Management',
            'is_active' => true,
        ]);

        $hr = Department::create([
            'company_id' => $company->id,
            'parent_id' => $executive->id,
            'code' => 'HRD',
            'name' => 'Human Resources & General Affairs',
            'is_active' => true,
        ]);

        $engineering = Department::create([
            'company_id' => $company->id,
            'parent_id' => $executive->id,
            'code' => 'ENG',
            'name' => 'Engineering & Technology',
            'is_active' => true,
        ]);

        $finance = Department::create([
            'company_id' => $company->id,
            'parent_id' => $executive->id,
            'code' => 'FIN',
            'name' => 'Finance & Accounting',
            'is_active' => true,
        ]);

        // 4. Create grades
        $grades = [
            ['code' => 'GR-01', 'name' => 'Executive / C-Level', 'level' => 1],
            ['code' => 'GR-02', 'name' => 'Senior Management / Head', 'level' => 2],
            ['code' => 'GR-03', 'name' => 'Specialist / Lead', 'level' => 3],
            ['code' => 'GR-04', 'name' => 'Officer / Engineer', 'level' => 4],
            ['code' => 'GR-05', 'name' => 'Junior Staff / Associate', 'level' => 5],
        ];

        $gradeModels = [];
        foreach ($grades as $g) {
            $gradeModels[$g['code']] = Grade::create([
                'company_id' => $company->id,
                'code' => $g['code'],
                'name' => $g['name'],
                'level' => $g['level'],
            ]);
        }

        // 5. Create positions
        Position::create([
            'company_id' => $company->id,
            'department_id' => $executive->id,
            'grade_id' => $gradeModels['GR-01']->id,
            'code' => 'POS-CEO',
            'name' => 'Chief Executive Officer',
            'is_active' => true,
        ]);

        Position::create([
            'company_id' => $company->id,
            'department_id' => $hr->id,
            'grade_id' => $gradeModels['GR-02']->id,
            'code' => 'POS-HRM',
            'name' => 'HR Manager',
            'is_active' => true,
        ]);

        Position::create([
            'company_id' => $company->id,
            'department_id' => $engineering->id,
            'grade_id' => $gradeModels['GR-03']->id,
            'code' => 'POS-TL',
            'name' => 'Tech Lead / Staff Engineer',
            'is_active' => true,
        ]);

        Position::create([
            'company_id' => $company->id,
            'department_id' => $engineering->id,
            'grade_id' => $gradeModels['GR-04']->id,
            'code' => 'POS-SWE',
            'name' => 'Software Engineer',
            'is_active' => true,
        ]);

        // 6. Create default Super Admin user
        $adminUser = User::firstOrCreate(
            ['email' => 'admin@peoplehub.local'],
            [
                'name' => 'Super Administrator',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );

        $adminUser->assignRole('super_admin');
    }
}
