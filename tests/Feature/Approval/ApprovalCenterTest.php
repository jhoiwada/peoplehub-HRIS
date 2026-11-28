<?php

declare(strict_types=1);

use App\Domain\Attendance\Enums\CorrectionStatus;
use App\Domain\Attendance\Enums\CorrectionType;
use App\Domain\Attendance\Models\AttendanceCorrection;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Leave\Models\LeaveType;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Domain\Reimbursement\Models\ReimbursementType;
use App\Models\User;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    Role::firstOrCreate(['name' => 'hr_admin']);
    Role::firstOrCreate(['name' => 'manager']);
    Role::firstOrCreate(['name' => 'employee']);

    $company = Company::create([
        'name' => 'PT Approval Test',
        'legal_name' => 'PT Approval Test Indonesia',
        'npwp' => '03.111.222.3-444.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $branch = Branch::create([
        'company_id' => $company->id,
        'code' => 'JKT-A',
        'name' => 'Jakarta',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $dept = Department::create([
        'company_id' => $company->id,
        'code' => 'TECH-A',
        'name' => 'Teknologi',
        'is_active' => true,
    ]);

    $grade = Grade::create([
        'company_id' => $company->id,
        'code' => 'G2',
        'name' => 'Lead',
        'level' => 2,
    ]);

    $pos = Position::create([
        'company_id' => $company->id,
        'department_id' => $dept->id,
        'grade_id' => $grade->id,
        'code' => 'LEAD',
        'name' => 'Team Lead',
        'is_active' => true,
    ]);

    $this->hrUser = User::factory()->create();
    $this->hrUser->assignRole('hr_admin');

    $this->managerUser = User::factory()->create();
    $this->managerUser->assignRole('manager');
    $this->managerEmp = Employee::create([
        'company_id' => $company->id,
        'branch_id' => $branch->id,
        'department_id' => $dept->id,
        'position_id' => $pos->id,
        'employee_number' => 'APR-MGR',
        'full_name' => 'Manager Satu',
        'email_work' => $this->managerUser->email,
        'phone' => '08111111000',
        'gender' => Gender::MALE,
        'birth_date' => '1990-01-15',
        'national_id' => '3171011501900031',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->managerUser->update(['employee_id' => $this->managerEmp->id]);

    $this->subUser = User::factory()->create();
    $this->subUser->assignRole('employee');
    $this->subEmp = Employee::create([
        'company_id' => $company->id,
        'branch_id' => $branch->id,
        'department_id' => $dept->id,
        'position_id' => $pos->id,
        'manager_id' => $this->managerEmp->id,
        'employee_number' => 'APR-SUB',
        'full_name' => 'Bawahan Satu',
        'email_work' => $this->subUser->email,
        'phone' => '08111111001',
        'gender' => Gender::FEMALE,
        'birth_date' => '1996-07-20',
        'national_id' => '3171012007960032',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2024-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->subUser->update(['employee_id' => $this->subEmp->id]);

    $this->otherEmp = Employee::create([
        'company_id' => $company->id,
        'branch_id' => $branch->id,
        'department_id' => $dept->id,
        'position_id' => $pos->id,
        'employee_number' => 'APR-OTH',
        'full_name' => 'Karyawan Divisi Lain',
        'email_work' => 'other@approval.test',
        'phone' => '08111111002',
        'gender' => Gender::MALE,
        'birth_date' => '1990-01-15',
        'national_id' => '3171011501900033',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2024-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $leaveType = LeaveType::create([
        'company_id' => $company->id,
        'code' => 'ANNUAL',
        'name' => 'Cuti Tahunan',
        'days_allowed' => 12,
        'is_paid' => true,
        'requires_attachment' => false,
        'deducts_annual_balance' => true,
        'is_active' => true,
    ]);

    LeaveRequest::create([
        'employee_id' => $this->subEmp->id,
        'leave_type_id' => $leaveType->id,
        'start_date' => now()->addDays(2)->toDateString(),
        'end_date' => now()->addDays(3)->toDateString(),
        'total_days' => 2,
        'reason' => 'Keperluan keluarga',
        'status' => LeaveRequestStatus::PENDING,
    ]);

    LeaveRequest::create([
        'employee_id' => $this->otherEmp->id,
        'leave_type_id' => $leaveType->id,
        'start_date' => now()->addDays(5)->toDateString(),
        'end_date' => now()->addDays(6)->toDateString(),
        'total_days' => 2,
        'reason' => 'Acara pribadi',
        'status' => LeaveRequestStatus::PENDING,
    ]);

    Overtime::create([
        'employee_id' => $this->subEmp->id,
        'date' => now()->toDateString(),
        'start_time' => '18:00:00',
        'end_time' => '20:00:00',
        'duration_minutes' => 120,
        'is_holiday' => false,
        'multiplier_hours' => 3.5,
        'hourly_rate' => 50000,
        'calculated_amount' => 175000,
        'compensation_type' => OvertimeCompensationType::PAID,
        'reason' => 'Rilis produksi malam',
        'status' => OvertimeStatus::PENDING,
    ]);

    AttendanceCorrection::create([
        'employee_id' => $this->subEmp->id,
        'date' => now()->subDay()->toDateString(),
        'correction_type' => CorrectionType::CLOCK_IN,
        'requested_clock_in_at' => now()->subDay()->setTime(8, 0),
        'reason' => 'Kendala jaringan GPS pagi',
        'status' => CorrectionStatus::PENDING,
    ]);

    $reimbursementType = ReimbursementType::create([
        'company_id' => $company->id,
        'code' => 'TRV',
        'name' => 'Transportasi Dinas',
        'max_amount_per_claim' => 2000000,
        'requires_receipt' => false,
        'is_active' => true,
    ]);

    ReimbursementRequest::create([
        'employee_id' => $this->subEmp->id,
        'reimbursement_type_id' => $reimbursementType->id,
        'claim_date' => now()->toDateString(),
        'amount' => 250000,
        'description' => 'Tiket kereta kunjungan klien',
        'status' => ReimbursementStatus::PENDING,
    ]);
});

test('hr admin sees multi module pending queue on approval center', function () {
    $this->actingAs($this->hrUser)
        ->get(route('approvals.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Approvals/Index')
            ->where('canApprove', true)
            ->has('pendingApprovals', 5)
            ->where('pendingApprovals', fn ($items) => collect($items)->contains(
                fn ($item) => $item['category'] === 'reimbursement' && str_contains($item['title'], 'Transportasi Dinas')
            ))
        );
});

test('manager only sees direct subordinates pending approvals', function () {
    $this->actingAs($this->managerUser)
        ->get(route('approvals.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Approvals/Index')
            ->where('canApprove', true)
            ->has('pendingApprovals', 4)
        );
});

test('regular employee sees zero pending queue and sees own submissions', function () {
    $this->actingAs($this->subUser)
        ->get(route('approvals.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Approvals/Index')
            ->where('canApprove', false)
            ->has('pendingApprovals', 0)
            ->has('mySubmissions', 4)
        );
});
