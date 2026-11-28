<?php

declare(strict_types=1);

namespace Tests\Feature\Analytics;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class HRAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    protected Company $company;

    protected Branch $branch;

    protected Department $techDept;

    protected Department $hrDept;

    protected Position $devPosition;

    protected Position $hrPosition;

    protected User $hrUser;

    protected Employee $hrEmployee;

    protected User $superAdminUser;

    protected User $staffUser;

    protected Employee $staffEmployee;

    protected function setUp(): void
    {
        parent::setUp();

        $hrRole = Role::findOrCreate('hr_admin', 'web');
        $superAdminRole = Role::findOrCreate('super_admin', 'web');
        $employeeRole = Role::findOrCreate('employee', 'web');

        $this->company = Company::create([
            'name' => 'PT PeopleHub Test',
            'legal_name' => 'PT PeopleHub Test Indonesia',
            'address' => 'Gedung Bursa Efek Indonesia Tower 2, Jakarta',
            'phone' => '+62 21 515 0000',
            'is_active' => true,
        ]);

        $this->branch = Branch::create([
            'company_id' => $this->company->id,
            'code' => 'JKT-01',
            'name' => 'Jakarta HQ',
            'latitude' => -6.2255880,
            'longitude' => 106.8081230,
            'geofence_radius_m' => 100,
            'is_active' => true,
        ]);

        $this->techDept = Department::create([
            'company_id' => $this->company->id,
            'code' => 'TECH',
            'name' => 'Technology Department',
            'is_active' => true,
        ]);

        $this->hrDept = Department::create([
            'company_id' => $this->company->id,
            'code' => 'HRD',
            'name' => 'Human Resources Department',
            'is_active' => true,
        ]);

        $this->devPosition = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->techDept->id,
            'code' => 'DEV-01',
            'name' => 'Senior Developer',
            'is_active' => true,
        ]);

        $this->hrPosition = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->hrDept->id,
            'code' => 'HR-MGR',
            'name' => 'HR Manager',
            'is_active' => true,
        ]);

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->hrDept->id,
            'position_id' => $this->hrPosition->id,
            'employee_number' => 'EMP-HR-001',
            'full_name' => 'HR Manager Siti',
            'gender' => Gender::FEMALE,
            'birth_date' => '1990-05-15',
            'national_id' => '3171015505900001',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2021-01-10',
        ]);

        $this->hrUser = User::factory()->create([
            'name' => 'HR Manager Siti',
            'email' => 'hr.siti@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole($hrRole);

        $this->superAdminUser = User::factory()->create([
            'name' => 'Super Administrator',
            'email' => 'admin@peoplehub.test',
        ]);
        $this->superAdminUser->assignRole($superAdminRole);

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->techDept->id,
            'position_id' => $this->devPosition->id,
            'employee_number' => 'EMP-DEV-002',
            'full_name' => 'Budi Santoso',
            'gender' => Gender::MALE,
            'birth_date' => '1998-08-20',
            'national_id' => '3171022008980002',
            'employment_status' => EmploymentStatus::CONTRACT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2023-06-01',
        ]);

        $this->staffUser = User::factory()->create([
            'name' => 'Budi Santoso',
            'email' => 'budi.santoso@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole($employeeRole);

        // Karyawan ke-3: Resigned dalam tahun berjalan
        Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->techDept->id,
            'position_id' => $this->devPosition->id,
            'employee_number' => 'EMP-DEV-003',
            'full_name' => 'Alumni Developer',
            'gender' => Gender::MALE,
            'birth_date' => '1993-03-10',
            'national_id' => '3171031003930003',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::RESIGNED,
            'join_date' => '2022-01-15',
            'resign_date' => CarbonImmutable::now()->subMonths(2)->toDateString(),
        ]);
    }

    public function test_regular_employee_cannot_access_hr_analytics(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('analytics.index'));

        $response->assertForbidden();
    }

    public function test_hr_admin_can_view_analytics_dashboard(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('analytics.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Analytics/Index')
            ->has('analytics')
            ->has('filters')
            ->has('availableYears')
            ->where('analytics.summary.total_active', 2)
            ->where('analytics.summary.left_this_year', 1)
        );
    }

    public function test_super_admin_can_view_analytics_dashboard(): void
    {
        $response = $this->actingAs($this->superAdminUser)
            ->get(route('analytics.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Analytics/Index')
        );
    }

    public function test_analytics_calculates_headcount_and_turnover_correctly(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('analytics.index', ['year' => CarbonImmutable::now()->year]));

        $response->assertOk();
        $analytics = $response->viewData('page')['props']['analytics'];

        $this->assertEquals(2, $analytics['summary']['total_active']);
        $this->assertEquals(1, $analytics['summary']['left_this_year']);
        $this->assertGreaterThan(0, $analytics['summary']['turnover_rate']);
        $this->assertGreaterThan(0, $analytics['summary']['retention_rate']);
    }

    public function test_analytics_calculates_demographics_properly(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('analytics.index'));

        $response->assertOk();
        $analytics = $response->viewData('page')['props']['analytics'];
        $demographics = $analytics['demographics'];

        $this->assertEquals(2, $demographics['total_active']);
        $this->assertEquals(1, $demographics['gender']['counts']['male']);
        $this->assertEquals(1, $demographics['gender']['counts']['female']);
        $this->assertEquals(50.0, $demographics['gender']['percentages']['male']);
        $this->assertEquals(50.0, $demographics['gender']['percentages']['female']);

        $this->assertEquals(1, $demographics['contract_status']['permanent']);
        $this->assertEquals(1, $demographics['contract_status']['contract']);
    }

    public function test_analytics_breaks_down_departments_correctly(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('analytics.index'));

        $response->assertOk();
        $analytics = $response->viewData('page')['props']['analytics'];
        $departments = collect($analytics['departments']);

        $techDept = $departments->firstWhere('code', 'TECH');
        $hrDept = $departments->firstWhere('code', 'HRD');

        $this->assertNotNull($techDept);
        $this->assertEquals(1, $techDept['active_count']);
        $this->assertEquals(1, $techDept['left_count']);

        $this->assertNotNull($hrDept);
        $this->assertEquals(1, $hrDept['active_count']);
        $this->assertEquals(0, $hrDept['left_count']);
    }

    public function test_hr_admin_can_export_turnover_csv(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('analytics.export', ['type' => 'turnover', 'year' => CarbonImmutable::now()->year]));

        $response->assertOk();
        $response->assertHeader('content-type', 'text/csv; charset=UTF-8');

        ob_start();
        $response->sendContent();
        $content = ob_get_clean();

        $this->assertStringContainsString('Bulan', $content);
        $this->assertStringContainsString('Karyawan Masuk', $content);
        $this->assertStringContainsString('Karyawan Keluar', $content);
        $this->assertStringContainsString('Jan,', $content);
    }

    public function test_hr_admin_can_export_demographics_csv(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('analytics.export', ['type' => 'demographics']));

        $response->assertOk();
        $response->assertHeader('content-type', 'text/csv; charset=UTF-8');

        ob_start();
        $response->sendContent();
        $content = ob_get_clean();

        $this->assertStringContainsString('Kategori', $content);
        $this->assertStringContainsString('Sub Kategori', $content);
        $this->assertStringContainsString('Gender,Laki-laki', $content);
        $this->assertStringContainsString('Gender,Perempuan', $content);
    }

    public function test_hr_admin_can_export_departments_csv(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('analytics.export', ['type' => 'departments']));

        $response->assertOk();
        $response->assertHeader('content-type', 'text/csv; charset=UTF-8');

        ob_start();
        $response->sendContent();
        $content = ob_get_clean();

        $this->assertStringContainsString('Kode Divisi', $content);
        $this->assertStringContainsString('Nama Divisi', $content);
        $this->assertStringContainsString('TECH,', $content);
        $this->assertStringContainsString('HRD,', $content);
    }

    public function test_regular_employee_cannot_export_analytics_csv(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('analytics.export', ['type' => 'turnover']));

        $response->assertForbidden();
    }
}
