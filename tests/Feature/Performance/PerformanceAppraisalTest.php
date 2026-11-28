<?php

declare(strict_types=1);

namespace Tests\Feature\Performance;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Performance\Actions\InitiateEmployeeAppraisalAction;
use App\Domain\Performance\Enums\AppraisalStatus;
use App\Domain\Performance\Enums\PeriodStatus;
use App\Domain\Performance\Models\AppraisalPeriod;
use App\Domain\Performance\Models\PerformanceAppraisal;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class PerformanceAppraisalTest extends TestCase
{
    use RefreshDatabase;

    protected Company $company;

    protected Branch $branch;

    protected Department $department;

    protected Position $mgrPosition;

    protected Position $devPosition;

    protected Employee $hrEmployee;

    protected User $hrUser;

    protected Employee $managerEmployee;

    protected User $managerUser;

    protected Employee $staffEmployee;

    protected User $staffUser;

    protected Employee $otherEmployee;

    protected User $otherUser;

    protected AppraisalPeriod $period;

    protected function setUp(): void
    {
        parent::setUp();

        $hrRole = Role::findOrCreate('hr_admin', 'web');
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

        $this->department = Department::create([
            'company_id' => $this->company->id,
            'code' => 'TECH',
            'name' => 'Engineering',
            'is_active' => true,
        ]);

        $this->mgrPosition = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'ENG-MGR',
            'name' => 'Engineering Manager',
            'is_active' => true,
        ]);

        $this->devPosition = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'DEV-01',
            'name' => 'Senior Developer',
            'is_active' => true,
        ]);

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->mgrPosition->id,
            'employee_number' => 'EMP-HR-001',
            'full_name' => 'Siti HR Manager',
            'gender' => Gender::FEMALE,
            'birth_date' => '1990-05-15',
            'national_id' => '3171015505900001',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2021-01-10',
        ]);
        $this->hrUser = User::factory()->create([
            'name' => 'Siti HR Manager',
            'email' => 'hr.siti@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole($hrRole);

        $this->managerEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->mgrPosition->id,
            'employee_number' => 'EMP-MGR-002',
            'full_name' => 'Hendra Manager',
            'gender' => Gender::MALE,
            'birth_date' => '1988-03-20',
            'national_id' => '3171022003880002',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2020-02-15',
        ]);
        $this->managerUser = User::factory()->create([
            'name' => 'Hendra Manager',
            'email' => 'hendra.manager@peoplehub.test',
            'employee_id' => $this->managerEmployee->id,
        ]);
        $this->managerUser->assignRole($employeeRole);

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->devPosition->id,
            'manager_id' => $this->managerEmployee->id,
            'employee_number' => 'EMP-DEV-003',
            'full_name' => 'Budi Santoso',
            'gender' => Gender::MALE,
            'birth_date' => '1995-08-20',
            'national_id' => '3171032008950003',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2022-03-01',
        ]);
        $this->staffUser = User::factory()->create([
            'name' => 'Budi Santoso',
            'email' => 'budi.santoso@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole($employeeRole);

        $this->otherEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->devPosition->id,
            'employee_number' => 'EMP-DEV-004',
            'full_name' => 'Rina Lestari',
            'gender' => Gender::FEMALE,
            'birth_date' => '1996-11-12',
            'national_id' => '3171041211960004',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2023-01-10',
        ]);
        $this->otherUser = User::factory()->create([
            'name' => 'Rina Lestari',
            'email' => 'rina.lestari@peoplehub.test',
            'employee_id' => $this->otherEmployee->id,
        ]);
        $this->otherUser->assignRole($employeeRole);

        $this->period = AppraisalPeriod::create([
            'company_id' => $this->company->id,
            'name' => 'Evaluasi Kinerja Semester 2 2026',
            'start_date' => '2026-07-01',
            'end_date' => '2026-12-31',
            'due_date' => '2026-12-31',
            'status' => PeriodStatus::ACTIVE,
        ]);
    }

    public function test_employee_can_view_performance_appraisals_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('performance.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Performance/Index')
            ->has('myAppraisals')
            ->has('teamAppraisals')
            ->where('canManage', false)
            ->where('isHrAdmin', false)
        );
    }

    public function test_hr_admin_can_view_create_appraisal_page(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('performance.create'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Performance/Create')
            ->has('periods')
            ->has('employees')
            ->has('defaultKpis')
        );
    }

    public function test_regular_employee_cannot_view_create_appraisal_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('performance.create'));

        $response->assertForbidden();
    }

    public function test_hr_admin_can_initiate_appraisal_for_employee(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('performance.store'), [
                'period_id' => $this->period->id,
                'employee_id' => $this->staffEmployee->id,
            ]);

        $response->assertRedirect(route('performance.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('performance_appraisals', [
            'period_id' => $this->period->id,
            'employee_id' => $this->staffEmployee->id,
            'manager_id' => $this->managerEmployee->id,
            'status' => AppraisalStatus::SELF_REVIEW->value,
        ]);

        $appraisal = PerformanceAppraisal::where('employee_id', $this->staffEmployee->id)->first();
        $this->assertNotNull($appraisal);
        $this->assertCount(4, $appraisal->kpiItems);
    }

    public function test_initiation_fails_if_appraisal_already_exists_for_period(): void
    {
        app(InitiateEmployeeAppraisalAction::class)->execute($this->period, $this->staffEmployee);

        $response = $this->actingAs($this->hrUser)
            ->post(route('performance.store'), [
                'period_id' => $this->period->id,
                'employee_id' => $this->staffEmployee->id,
            ]);

        $response->assertSessionHasErrors(['employee_id']);
    }

    public function test_employee_can_view_own_appraisal_detail(): void
    {
        $appraisal = app(InitiateEmployeeAppraisalAction::class)->execute($this->period, $this->staffEmployee);

        $response = $this->actingAs($this->staffUser)
            ->get(route('performance.show', $appraisal->uuid));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Performance/Show')
            ->where('appraisal.id', $appraisal->id)
            ->where('isOwner', true)
            ->where('canReview', false)
        );
    }

    public function test_employee_cannot_view_other_employee_appraisal(): void
    {
        $appraisal = app(InitiateEmployeeAppraisalAction::class)->execute($this->period, $this->staffEmployee);

        $response = $this->actingAs($this->otherUser)
            ->get(route('performance.show', $appraisal->uuid));

        $response->assertForbidden();
    }

    public function test_employee_can_submit_self_appraisal(): void
    {
        $appraisal = app(InitiateEmployeeAppraisalAction::class)->execute($this->period, $this->staffEmployee);

        $itemsPayload = [];
        foreach ($appraisal->kpiItems as $kpi) {
            $itemsPayload[$kpi->id] = [
                'self_rating' => 4,
                'achievement' => 'Menyelesaikan seluruh target tepat waktu.',
            ];
        }

        $response = $this->actingAs($this->staffUser)
            ->post(route('performance.self', $appraisal->uuid), [
                'items' => $itemsPayload,
                'self_notes' => 'Tahun ini saya banyak belajar tentang arsitektur sistem.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $appraisal->refresh();
        $this->assertEquals(AppraisalStatus::MANAGER_REVIEW, $appraisal->status);
        $this->assertEquals(80.0, $appraisal->self_score);
        $this->assertEquals('Tahun ini saya banyak belajar tentang arsitektur sistem.', $appraisal->self_notes);
    }

    public function test_manager_can_submit_review_and_calculates_final_score_and_grade(): void
    {
        $appraisal = app(InitiateEmployeeAppraisalAction::class)->execute($this->period, $this->staffEmployee);

        // Karyawan kirim self-review terlebih dahulu
        $itemsPayload = [];
        foreach ($appraisal->kpiItems as $kpi) {
            $itemsPayload[$kpi->id] = [
                'self_rating' => 4,
                'achievement' => 'Pencapaian bagus',
            ];
        }
        $this->actingAs($this->staffUser)->post(route('performance.self', $appraisal->uuid), [
            'items' => $itemsPayload,
        ]);

        $appraisal->refresh();

        // Manager memberikan rating 5 untuk semua KPI
        $managerPayload = [];
        foreach ($appraisal->kpiItems as $kpi) {
            $managerPayload[$kpi->id] = [
                'manager_rating' => 5,
                'comments' => 'Performa kerja luar biasa dan konsisten.',
            ];
        }

        $response = $this->actingAs($this->managerUser)
            ->post(route('performance.review', $appraisal->uuid), [
                'items' => $managerPayload,
                'manager_notes' => 'Direkomendasikan untuk promosi jabatan ke Lead Engineer.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $appraisal->refresh();
        $this->assertEquals(AppraisalStatus::COMPLETED, $appraisal->status);
        $this->assertEquals(100.0, $appraisal->final_score);
        $this->assertEquals('A', $appraisal->final_grade->value);
        $this->assertEquals('Direkomendasikan untuk promosi jabatan ke Lead Engineer.', $appraisal->manager_notes);
        $this->assertNotNull($appraisal->completed_at);
    }

    public function test_regular_employee_cannot_submit_manager_review(): void
    {
        $appraisal = app(InitiateEmployeeAppraisalAction::class)->execute($this->period, $this->staffEmployee);

        $response = $this->actingAs($this->otherUser)
            ->post(route('performance.review', $appraisal->uuid), [
                'items' => [],
            ]);

        $response->assertForbidden();
    }
}
