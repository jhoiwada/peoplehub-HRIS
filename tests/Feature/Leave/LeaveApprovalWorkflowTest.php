<?php

declare(strict_types=1);

namespace Tests\Feature\Leave;

use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Actions\AllocateAnnualLeaveAction;
use App\Domain\Leave\Actions\ApproveLeaveRequestAction;
use App\Domain\Leave\Actions\RejectLeaveRequestAction;
use App\Domain\Leave\Actions\SubmitLeaveRequestAction;
use App\Domain\Leave\Enums\LeaveLedgerType;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\LeaveType;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Workflow Test',
        'legal_name' => 'PT Workflow Test Indonesia',
        'npwp' => '01.234.567.8-222.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'JKT-WF',
        'name' => 'SCBD Jakarta',
        'latitude' => -6.2255880,
        'longitude' => 106.8081230,
        'geofence_radius_m' => 100,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->department = Department::create([
        'company_id' => $this->company->id,
        'code' => 'OPS',
        'name' => 'Operations',
        'is_active' => true,
    ]);

    $this->gradeMgr = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-02',
        'name' => 'Manager',
        'level' => 2,
    ]);

    $this->gradeStaff = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-04',
        'name' => 'Staff',
        'level' => 4,
    ]);

    $this->posMgr = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeMgr->id,
        'code' => 'POS-MGR',
        'name' => 'Ops Manager',
        'is_active' => true,
    ]);

    $this->posStaff = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeStaff->id,
        'code' => 'POS-STF',
        'name' => 'Ops Staff',
        'is_active' => true,
    ]);

    // 1. Manager Employee & User
    $this->manager = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posMgr->id,
        'employee_number' => 'EMP-MGR-01',
        'full_name' => 'Manager Hendra',
        'gender' => Gender::MALE,
        'birth_date' => '1985-04-12',
        'national_id' => '3171011204850001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2020-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->managerUser = User::factory()->create([
        'employee_id' => $this->manager->id,
    ]);

    // 2. Staff Employee & User (Reporting to Manager)
    $this->staff = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posStaff->id,
        'manager_id' => $this->manager->id,
        'employee_number' => 'EMP-STF-01',
        'full_name' => 'Staff Rian',
        'gender' => Gender::MALE,
        'birth_date' => '1996-08-20',
        'national_id' => '3171012008960002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-06-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->staffUser = User::factory()->create([
        'employee_id' => $this->staff->id,
    ]);

    // 3. HR Admin User
    Permission::findOrCreate('leave.approve', 'web');
    $this->hrUser = User::factory()->create();
    $this->hrUser->givePermissionTo('leave.approve');

    $this->annualType = LeaveType::create([
        'company_id' => $this->company->id,
        'code' => 'ANNUAL',
        'name' => 'Cuti Tahunan',
        'days_allowed' => 12,
        'is_paid' => true,
        'requires_attachment' => false,
        'deducts_annual_balance' => true,
        'is_active' => true,
    ]);

    $this->allocateAction = new AllocateAnnualLeaveAction;
    $this->submitAction = new SubmitLeaveRequestAction;
    $this->approveAction = new ApproveLeaveRequestAction;
    $this->rejectAction = new RejectLeaveRequestAction;

    $this->allocateAction->execute($this->staff, 2026, 12.0);
});

test('multi-level leave approval workflow from staff to manager to hr admin', function () {
    // 1. Staff submits leave for Monday to Wednesday (3 days)
    $startDate = CarbonImmutable::parse('2026-11-23');
    $endDate = CarbonImmutable::parse('2026-11-25');

    $request = $this->submitAction->execute(
        employee: $this->staff,
        leaveType: $this->annualType,
        startDate: $startDate,
        endDate: $endDate,
        reason: 'Keperluan keluarga penting',
        submittedByUser: $this->staffUser
    );

    expect($request->status)->toBe(LeaveRequestStatus::PENDING)
        ->and($request->total_days)->toBe(3);

    // 2. Manager approves -> status transitions to approved_by_manager
    $request = $this->approveAction->execute(
        leaveRequest: $request,
        approver: $this->managerUser,
        comments: 'Disetujui manajer, pekerjaan telah didelegasikan.'
    );

    expect($request->status)->toBe(LeaveRequestStatus::APPROVED_BY_MANAGER);

    // 3. HR Admin performs final approval -> status transitions to approved
    $request = $this->approveAction->execute(
        leaveRequest: $request,
        approver: $this->hrUser,
        comments: 'Verifikasi HR selesai.'
    );

    expect($request->status)->toBe(LeaveRequestStatus::APPROVED)
        ->and($request->approved_by)->toBe($this->hrUser->id)
        ->and($request->approved_at)->not->toBeNull();

    // 4. Verify balance is debited and ledger recorded
    $balance = $this->staff->leaveBalances()->where('year', 2026)->first();
    expect((float) $balance->used_days)->toBe(3.0)
        ->and((float) $balance->remaining_days)->toBe(9.0);

    $this->assertDatabaseHas('leave_ledgers', [
        'employee_id' => $this->staff->id,
        'type' => LeaveLedgerType::DEBIT->value,
        'days' => 3.0,
    ]);

    // 5. Verify attendance days are synced with status = LEAVE
    $attendances = Attendance::where('employee_id', $this->staff->id)->get();
    expect($attendances)->toHaveCount(3);
    foreach ($attendances as $att) {
        expect($att->status)->toBe(AttendanceStatus::LEAVE)
            ->and($att->work_minutes)->toBe(0);
    }
});

test('manager can reject leave request with rejection reason', function () {
    $request = $this->submitAction->execute(
        employee: $this->staff,
        leaveType: $this->annualType,
        startDate: CarbonImmutable::parse('2026-11-23'),
        endDate: CarbonImmutable::parse('2026-11-24'),
        reason: 'Liburan',
        submittedByUser: $this->staffUser
    );

    $rejected = $this->rejectAction->execute(
        leaveRequest: $request,
        rejector: $this->managerUser,
        reason: 'Kebutuhan operasional tinggi, jadwal rilis proyek.'
    );

    expect($rejected->status)->toBe(LeaveRequestStatus::REJECTED)
        ->and($rejected->rejection_reason)->toBe('Kebutuhan operasional tinggi, jadwal rilis proyek.');

    // Balance remains untouched
    $balance = $this->staff->leaveBalances()->where('year', 2026)->first();
    expect((float) $balance->used_days)->toBe(0.0)
        ->and((float) $balance->remaining_days)->toBe(12.0);
});
