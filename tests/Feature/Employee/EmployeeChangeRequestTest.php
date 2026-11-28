<?php

declare(strict_types=1);

namespace Tests\Feature\Employee;

use App\Domain\Employee\Enums\ChangeRequestStatus;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Employee\Models\EmployeeChangeRequest;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class EmployeeChangeRequestTest extends TestCase
{
    use RefreshDatabase;

    protected Company $company;

    protected Branch $branch;

    protected Department $department;

    protected Position $position;

    protected Employee $hrEmployee;

    protected User $hrUser;

    protected Employee $staffEmployee;

    protected User $staffUser;

    protected Employee $otherEmployee;

    protected User $otherUser;

    protected function setUp(): void
    {
        parent::setUp();

        $hrRole = Role::findOrCreate('hr_admin', 'web');
        $employeeRole = Role::findOrCreate('employee', 'web');

        $this->company = Company::create([
            'name' => 'PT Nusantara Sejahtera',
            'legal_name' => 'PT Nusantara Sejahtera Indonesia',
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
            'name' => 'Technology Department',
            'is_active' => true,
        ]);

        $this->position = Position::create([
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
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-HR-001',
            'full_name' => 'Siti Rahmawati',
            'gender' => Gender::FEMALE,
            'birth_date' => '1990-01-01',
            'national_id' => '3171010101900001',
            'religion' => 'Islam',
            'marital_status' => 'single',
            'phone' => '081299990001',
            'email_personal' => 'hr.admin@example.com',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2021-01-01',
        ]);

        $this->hrUser = User::factory()->create([
            'name' => 'Siti Rahmawati',
            'email' => 'hr@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole($hrRole);

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-DEV-002',
            'full_name' => 'Budi Santoso',
            'gender' => Gender::MALE,
            'birth_date' => '1995-02-02',
            'national_id' => '3171020202950002',
            'religion' => 'Islam',
            'marital_status' => 'married',
            'phone' => '081299990002',
            'email_personal' => 'budi.original@example.com',
            'address_domicile' => 'Jl. Kebon Jeruk No. 10, Jakarta Barat',
            'address_ktp' => 'Jl. Kebon Jeruk No. 10, Jakarta Barat',
            'bank_name' => 'BCA',
            'bank_account_no' => '1234567890',
            'bank_account_name' => 'Budi Santoso',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2022-02-01',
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
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-DEV-003',
            'full_name' => 'Siti Rahma',
            'gender' => Gender::FEMALE,
            'birth_date' => '1996-03-03',
            'national_id' => '3171030303960003',
            'religion' => 'Islam',
            'marital_status' => 'single',
            'phone' => '081299990003',
            'email_personal' => 'siti.rahma@example.com',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2023-03-01',
        ]);

        $this->otherUser = User::factory()->create([
            'name' => 'Siti Rahma',
            'email' => 'siti.rahma@peoplehub.test',
            'employee_id' => $this->otherEmployee->id,
        ]);
        $this->otherUser->assignRole($employeeRole);
    }

    public function test_employee_can_view_change_requests_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('profile.change-requests.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Employee/ChangeRequest/Index')
            ->has('myRequests')
            ->has('teamRequests')
            ->where('canManage', false)
        );
    }

    public function test_employee_can_view_create_change_request_form(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('profile.change-requests.create'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Employee/ChangeRequest/Create')
            ->where('currentData.phone', '081299990002')
            ->where('currentData.bank_name', 'BCA')
            ->where('currentData.bank_account_no', '1234567890')
        );
    }

    public function test_employee_can_submit_valid_change_request(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->post(route('profile.change-requests.store'), [
                'phone' => '081288887777',
                'email_personal' => 'budi.new@example.com',
                'address_domicile' => 'Apartemen Mediterania Tower B No 1205, Jakarta',
                'address_ktp' => 'Jl. Kebon Jeruk No. 10, Jakarta Barat',
                'bank_name' => 'Bank Mandiri',
                'bank_account_no' => '1370012345678',
                'bank_account_name' => 'Budi Santoso',
                'reason' => 'Pindah domisili dan ganti rekening payroll utama',
            ]);

        $response->assertRedirect(route('profile.change-requests.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('employee_change_requests', [
            'employee_id' => $this->staffEmployee->id,
            'company_id' => $this->company->id,
            'status' => ChangeRequestStatus::PENDING->value,
            'reason' => 'Pindah domisili dan ganti rekening payroll utama',
        ]);

        $request = EmployeeChangeRequest::where('employee_id', $this->staffEmployee->id)->first();
        $this->assertNotNull($request);
        $this->assertEquals('081288887777', $request->proposed_data_json['phone']);
        $this->assertEquals('Bank Mandiri', $request->proposed_data_json['bank_name']);
        $this->assertEquals('1370012345678', $request->proposed_data_json['bank_account_no']);
    }

    public function test_submission_fails_if_pending_request_already_exists(): void
    {
        EmployeeChangeRequest::create([
            'employee_id' => $this->staffEmployee->id,
            'company_id' => $this->company->id,
            'status' => ChangeRequestStatus::PENDING,
            'current_data_json' => ['phone' => '081299990002'],
            'proposed_data_json' => ['phone' => '081288887777'],
            'reason' => 'Permohonan pertama yang masih pending',
        ]);

        $response = $this->actingAs($this->staffUser)
            ->post(route('profile.change-requests.store'), [
                'phone' => '081211112222',
                'reason' => 'Mencoba mengajukan permohonan kedua',
            ]);

        $response->assertSessionHasErrors(['status']);
    }

    public function test_submission_fails_if_no_changes_detected(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->post(route('profile.change-requests.store'), [
                'phone' => '081299990002',
                'email_personal' => 'budi.original@example.com',
                'address_domicile' => 'Jl. Kebon Jeruk No. 10, Jakarta Barat',
                'address_ktp' => 'Jl. Kebon Jeruk No. 10, Jakarta Barat',
                'bank_name' => 'BCA',
                'bank_account_no' => '1234567890',
                'bank_account_name' => 'Budi Santoso',
                'reason' => 'Tidak mengubah apapun',
            ]);

        $response->assertSessionHasErrors(['proposed_data']);
    }

    public function test_employee_can_view_own_change_request_detail(): void
    {
        $changeRequest = EmployeeChangeRequest::create([
            'employee_id' => $this->staffEmployee->id,
            'company_id' => $this->company->id,
            'status' => ChangeRequestStatus::PENDING,
            'current_data_json' => ['phone' => '081299990002'],
            'proposed_data_json' => ['phone' => '081288887777'],
            'reason' => 'Ganti nomor HP WhatsApp',
        ]);

        $response = $this->actingAs($this->staffUser)
            ->get(route('profile.change-requests.show', $changeRequest->uuid));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('Employee/ChangeRequest/Show')
            ->where('changeRequest.id', $changeRequest->id)
            ->where('isOwner', true)
        );
    }

    public function test_employee_cannot_view_other_employee_change_request(): void
    {
        $changeRequest = EmployeeChangeRequest::create([
            'employee_id' => $this->staffEmployee->id,
            'company_id' => $this->company->id,
            'status' => ChangeRequestStatus::PENDING,
            'current_data_json' => ['phone' => '081299990002'],
            'proposed_data_json' => ['phone' => '081288887777'],
            'reason' => 'Ganti nomor HP WhatsApp',
        ]);

        $response = $this->actingAs($this->otherUser)
            ->get(route('profile.change-requests.show', $changeRequest->uuid));

        $response->assertForbidden();
    }

    public function test_hr_admin_can_approve_change_request_and_updates_employee_profile(): void
    {
        $changeRequest = EmployeeChangeRequest::create([
            'employee_id' => $this->staffEmployee->id,
            'company_id' => $this->company->id,
            'status' => ChangeRequestStatus::PENDING,
            'current_data_json' => [
                'phone' => '081299990002',
                'address_domicile' => 'Jl. Kebon Jeruk No. 10, Jakarta Barat',
                'bank_name' => 'BCA',
                'bank_account_no' => '1234567890',
            ],
            'proposed_data_json' => [
                'phone' => '081288887777',
                'address_domicile' => 'Jl. Rasuna Said Kav 1, Jakarta Selatan',
                'bank_name' => 'Bank Mandiri',
                'bank_account_no' => '1370012345678',
            ],
            'reason' => 'Update kontak dan bank gaji',
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('profile.change-requests.approve', $changeRequest->uuid));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $changeRequest->refresh();
        $this->assertEquals(ChangeRequestStatus::APPROVED, $changeRequest->status);
        $this->assertEquals($this->hrUser->id, $changeRequest->reviewed_by);
        $this->assertNotNull($changeRequest->reviewed_at);

        $this->staffEmployee->refresh();
        $this->assertEquals('081288887777', $this->staffEmployee->phone);
        $this->assertEquals('Jl. Rasuna Said Kav 1, Jakarta Selatan', $this->staffEmployee->address_domicile);
        $this->assertEquals('Bank Mandiri', $this->staffEmployee->bank_name);
        $this->assertEquals('1370012345678', $this->staffEmployee->bank_account_no);
    }

    public function test_hr_admin_can_reject_change_request_with_reason_and_employee_profile_remains_unchanged(): void
    {
        $changeRequest = EmployeeChangeRequest::create([
            'employee_id' => $this->staffEmployee->id,
            'company_id' => $this->company->id,
            'status' => ChangeRequestStatus::PENDING,
            'current_data_json' => [
                'bank_name' => 'BCA',
                'bank_account_no' => '1234567890',
            ],
            'proposed_data_json' => [
                'bank_name' => 'Bank Mandiri',
                'bank_account_no' => '9999999999',
            ],
            'reason' => 'Perubahan rekening tanpa melampirkan buku tabungan',
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('profile.change-requests.reject', $changeRequest->uuid), [
                'reject_reason' => 'Nama pemilik rekening tidak sesuai dengan KTP karyawan.',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $changeRequest->refresh();
        $this->assertEquals(ChangeRequestStatus::REJECTED, $changeRequest->status);
        $this->assertEquals('Nama pemilik rekening tidak sesuai dengan KTP karyawan.', $changeRequest->reject_reason);
        $this->assertEquals($this->hrUser->id, $changeRequest->reviewed_by);

        $this->staffEmployee->refresh();
        $this->assertEquals('BCA', $this->staffEmployee->bank_name);
        $this->assertEquals('1234567890', $this->staffEmployee->bank_account_no);
    }

    public function test_regular_employee_cannot_approve_or_reject_requests(): void
    {
        $changeRequest = EmployeeChangeRequest::create([
            'employee_id' => $this->staffEmployee->id,
            'company_id' => $this->company->id,
            'status' => ChangeRequestStatus::PENDING,
            'current_data_json' => ['phone' => '081299990002'],
            'proposed_data_json' => ['phone' => '081288887777'],
            'reason' => 'Ganti nomor HP WhatsApp',
        ]);

        $approveResponse = $this->actingAs($this->otherUser)
            ->post(route('profile.change-requests.approve', $changeRequest->uuid));
        $approveResponse->assertForbidden();

        $rejectResponse = $this->actingAs($this->otherUser)
            ->post(route('profile.change-requests.reject', $changeRequest->uuid), [
                'reject_reason' => 'Tidak punya hak akses.',
            ]);
        $rejectResponse->assertForbidden();
    }
}
