<?php

declare(strict_types=1);

namespace Tests\Feature\Contract;

use App\Domain\Contract\Actions\CalculatePkwtCompensationAction;
use App\Domain\Contract\Enums\ContractStatus;
use App\Domain\Contract\Models\EmployeeContract;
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

class ContractMonitoringTest extends TestCase
{
    use RefreshDatabase;

    protected Company $company;

    protected Branch $branch;

    protected Department $department;

    protected Position $position;

    protected Employee $hrEmployee;

    protected User $hrUser;

    protected Employee $contractEmployee;

    protected User $contractUser;

    protected function setUp(): void
    {
        parent::setUp();

        Role::findOrCreate('hr_admin', 'web');
        Role::findOrCreate('employee', 'web');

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
            'code' => 'OPS',
            'name' => 'Operations',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'OPS-01',
            'name' => 'Field Operator',
            'is_active' => true,
        ]);

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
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
            'email' => 'siti.hr@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole('hr_admin');

        $this->contractEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-OPS-001',
            'full_name' => 'Bambang PKWT',
            'gender' => Gender::MALE,
            'birth_date' => '1996-03-20',
            'national_id' => '3171012003960002',
            'employment_status' => EmploymentStatus::CONTRACT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2025-12-01',
            'contract_start' => '2025-12-01',
            'contract_end' => '2026-11-30',
        ]);

        $this->contractUser = User::factory()->create([
            'name' => 'Bambang PKWT',
            'email' => 'bambang.pkwt@peoplehub.test',
            'employee_id' => $this->contractEmployee->id,
        ]);
        $this->contractUser->assignRole('employee');
    }

    public function test_hr_admin_can_view_contract_monitoring_index(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('contracts.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Contract/Index')
            ->has('contracts')
            ->has('metrics')
        );
    }

    public function test_regular_employee_cannot_view_contract_monitoring_index(): void
    {
        $response = $this->actingAs($this->contractUser)
            ->get(route('contracts.index'));

        $response->assertStatus(403);
    }

    public function test_hr_admin_can_view_create_contract_page(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('contracts.create'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Contract/Create')
            ->has('employees')
            ->has('contractTypes')
        );
    }

    public function test_hr_admin_can_create_new_pkwt_contract(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('contracts.store'), [
                'employee_id' => $this->contractEmployee->id,
                'contract_type' => 'contract',
                'sequence_number' => 1,
                'start_date' => '2026-01-01',
                'end_date' => '2026-12-31',
                'base_salary' => 6500000,
                'notes' => 'Kontrak kerja PKWT-1 Tahun 2026',
            ]);

        $response->assertRedirect(route('contracts.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('employee_contracts', [
            'company_id' => $this->company->id,
            'employee_id' => $this->contractEmployee->id,
            'contract_type' => EmploymentStatus::CONTRACT->value,
            'sequence_number' => 1,
            'base_salary' => 6500000,
            'status' => ContractStatus::ACTIVE->value,
        ]);

        $this->contractEmployee->refresh();
        $this->assertEquals('2026-01-01', $this->contractEmployee->contract_start->toDateString());
        $this->assertEquals('2026-12-31', $this->contractEmployee->contract_end->toDateString());
    }

    public function test_create_contract_validation_errors(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('contracts.store'), [
                'employee_id' => '',
                'contract_type' => 'invalid_type',
                'start_date' => '',
                'base_salary' => '',
            ]);

        $response->assertSessionHasErrors(['employee_id', 'contract_type', 'start_date', 'base_salary']);
    }

    public function test_contract_urgency_and_days_remaining_calculation(): void
    {
        $now = CarbonImmutable::now()->startOfDay();

        // 15 hari lagi -> Critical
        $criticalContract = EmployeeContract::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->contractEmployee->id,
            'contract_number' => '001/PKWT-1/HRD-PH/2026',
            'contract_type' => EmploymentStatus::CONTRACT,
            'start_date' => $now->subMonths(11)->toDateString(),
            'end_date' => $now->addDays(15)->toDateString(),
            'base_salary' => 6000000,
            'status' => ContractStatus::ACTIVE,
        ]);

        $this->assertEquals('critical', $criticalContract->urgency());
        $this->assertEquals(15, $criticalContract->daysRemaining());

        // 45 hari lagi -> Warning
        $warningContract = EmployeeContract::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->contractEmployee->id,
            'contract_number' => '002/PKWT-1/HRD-PH/2026',
            'contract_type' => EmploymentStatus::CONTRACT,
            'start_date' => $now->subMonths(10)->toDateString(),
            'end_date' => $now->addDays(45)->toDateString(),
            'base_salary' => 6000000,
            'status' => ContractStatus::ACTIVE,
        ]);

        $this->assertEquals('warning', $warningContract->urgency());

        // 75 hari lagi -> Notice
        $noticeContract = EmployeeContract::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->contractEmployee->id,
            'contract_number' => '003/PKWT-1/HRD-PH/2026',
            'contract_type' => EmploymentStatus::CONTRACT,
            'start_date' => $now->subMonths(9)->toDateString(),
            'end_date' => $now->addDays(75)->toDateString(),
            'base_salary' => 6000000,
            'status' => ContractStatus::ACTIVE,
        ]);

        $this->assertEquals('notice', $noticeContract->urgency());
    }

    public function test_statutory_pkwt_compensation_calculation_pp_35_2021(): void
    {
        $calculator = new CalculatePkwtCompensationAction;

        // 12 bulan (1 tahun penuh) dengan gaji Rp 6.000.000 = Rp 6.000.000
        $oneYearCompensation = $calculator->execute('2025-01-01', '2025-12-31', 6000000);
        $this->assertEquals(6000000, round($oneYearCompensation));

        // 6 bulan (setengah tahun) dengan gaji Rp 6.000.000 = Rp 3.000.000
        $sixMonthsCompensation = $calculator->execute('2026-01-01', '2026-06-30', 6000000);
        $this->assertEquals(3000000, round($sixMonthsCompensation));
    }

    public function test_hr_admin_can_extend_pkwt_contract(): void
    {
        $contract = EmployeeContract::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->contractEmployee->id,
            'contract_number' => '004/PKWT-1/HRD-PH/2026',
            'contract_type' => EmploymentStatus::CONTRACT,
            'sequence_number' => 1,
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'base_salary' => 6000000,
            'status' => ContractStatus::ACTIVE,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('contracts.extend', $contract), [
                'new_start_date' => '2027-01-01',
                'new_end_date' => '2027-12-31',
                'new_base_salary' => 6800000,
                'notes' => 'Perpanjangan kontrak PKWT-2',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $contract->refresh();
        $this->assertEquals(ContractStatus::RENEWED, $contract->status);

        $newContract = EmployeeContract::where('employee_id', $this->contractEmployee->id)
            ->where('sequence_number', 2)
            ->first();

        $this->assertNotNull($newContract);
        $this->assertEquals(ContractStatus::ACTIVE, $newContract->status);
        $this->assertEquals('2027-01-01', $newContract->start_date->toDateString());
        $this->assertEquals('2027-12-31', $newContract->end_date->toDateString());
        $this->assertEquals(6800000, $newContract->base_salary);
    }

    public function test_hr_admin_can_promote_employee_to_permanent(): void
    {
        $contract = EmployeeContract::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->contractEmployee->id,
            'contract_number' => '005/PKWT-1/HRD-PH/2026',
            'contract_type' => EmploymentStatus::CONTRACT,
            'sequence_number' => 1,
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'base_salary' => 6000000,
            'status' => ContractStatus::ACTIVE,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('contracts.promote', $contract), [
                'effective_date' => '2027-01-01',
                'base_salary' => 7500000,
                'notes' => 'Pengangkatan Karyawan Tetap setelah evaluasi memuaskan',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $contract->refresh();
        $this->assertEquals(ContractStatus::PROMOTED, $contract->status);

        $permanentContract = EmployeeContract::where('employee_id', $this->contractEmployee->id)
            ->where('contract_type', EmploymentStatus::PERMANENT)
            ->first();

        $this->assertNotNull($permanentContract);
        $this->assertEquals(ContractStatus::ACTIVE, $permanentContract->status);
        $this->assertNull($permanentContract->end_date);
        $this->assertEquals(7500000, $permanentContract->base_salary);

        $this->contractEmployee->refresh();
        $this->assertEquals(EmploymentStatus::PERMANENT, $this->contractEmployee->employment_status);
        $this->assertNull($this->contractEmployee->contract_end);
    }

    public function test_hr_admin_can_terminate_contract_and_save_compensation(): void
    {
        $contract = EmployeeContract::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->contractEmployee->id,
            'contract_number' => '006/PKWT-1/HRD-PH/2026',
            'contract_type' => EmploymentStatus::CONTRACT,
            'sequence_number' => 1,
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'base_salary' => 6000000,
            'status' => ContractStatus::ACTIVE,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('contracts.terminate', $contract), [
                'status' => 'completed',
                'compensation_amount' => 6000000,
                'notes' => 'Kontrak selesai dan hak kompensasi telah dibayarkan.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $contract->refresh();
        $this->assertEquals(ContractStatus::COMPLETED, $contract->status);
        $this->assertEquals(6000000, $contract->compensation_amount);
    }

    public function test_regular_employee_cannot_extend_or_terminate_contract(): void
    {
        $contract = EmployeeContract::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->contractEmployee->id,
            'contract_number' => '007/PKWT-1/HRD-PH/2026',
            'contract_type' => EmploymentStatus::CONTRACT,
            'sequence_number' => 1,
            'start_date' => '2026-01-01',
            'end_date' => '2026-12-31',
            'base_salary' => 6000000,
            'status' => ContractStatus::ACTIVE,
        ]);

        $extendResponse = $this->actingAs($this->contractUser)
            ->post(route('contracts.extend', $contract), [
                'new_start_date' => '2027-01-01',
                'new_end_date' => '2027-12-31',
            ]);
        $extendResponse->assertStatus(403);

        $termResponse = $this->actingAs($this->contractUser)
            ->post(route('contracts.terminate', $contract), [
                'status' => 'completed',
            ]);
        $termResponse->assertStatus(403);
    }
}
