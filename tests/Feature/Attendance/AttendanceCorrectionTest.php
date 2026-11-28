<?php

declare(strict_types=1);

namespace Tests\Feature\Attendance;

use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Enums\CorrectionStatus;
use App\Domain\Attendance\Enums\CorrectionType;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\AttendanceCorrection;
use App\Domain\Attendance\Models\Shift;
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
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AttendanceCorrectionTest extends TestCase
{
    use RefreshDatabase;

    protected Company $company;

    protected Branch $branch;

    protected Department $department;

    protected Position $position;

    protected Shift $shift;

    protected Employee $managerEmployee;

    protected User $managerUser;

    protected Employee $staffEmployee;

    protected User $staffUser;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Roles & Permissions
        Permission::findOrCreate('attendance.view', 'web');
        Permission::findOrCreate('attendance.manage', 'web');

        $managerRole = Role::findOrCreate('manager', 'web');
        $managerRole->givePermissionTo(['attendance.view', 'attendance.manage']);

        $employeeRole = Role::findOrCreate('employee', 'web');
        $employeeRole->givePermissionTo('attendance.view');

        // 2. Organization structure
        $this->company = Company::create([
            'name' => 'PT PeopleHub Test',
            'legal_name' => 'PT PeopleHub Test Indonesia',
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
            'code' => 'ENG',
            'name' => 'Engineering',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'POS-SE',
            'name' => 'Software Engineer',
            'is_active' => true,
        ]);

        $this->shift = Shift::create([
            'company_id' => $this->company->id,
            'code' => 'SH-REG',
            'name' => 'Shift Reguler Pagi',
            'start_time' => '09:00:00',
            'end_time' => '18:00:00',
            'late_tolerance_minutes' => 15,
            'is_active' => true,
        ]);

        // 3. Manager
        $this->managerEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'MGR-001',
            'full_name' => 'Bambang Manager',
            'email_work' => 'manager@test.com',
            'phone' => '081234567890',
            'gender' => Gender::MALE,
            'birth_place' => 'Jakarta',
            'birth_date' => '1985-01-01',
            'religion' => 'Islam',
            'marital_status' => 'married',
            'national_id' => '3171010101850001',
            'address_ktp' => 'Jakarta',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2020-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->managerUser = User::factory()->create([
            'name' => 'Bambang Manager',
            'email' => 'manager@test.com',
            'employee_id' => $this->managerEmployee->id,
        ]);
        $this->managerUser->assignRole('manager');

        // 4. Staff Employee (reporting to Manager)
        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'manager_id' => $this->managerEmployee->id,
            'employee_number' => 'EMP-002',
            'full_name' => 'Agus Karyawan',
            'email_work' => 'agus@test.com',
            'phone' => '081234567899',
            'gender' => Gender::MALE,
            'birth_place' => 'Bandung',
            'birth_date' => '1995-05-05',
            'religion' => 'Islam',
            'marital_status' => 'single',
            'national_id' => '3271010505950002',
            'address_ktp' => 'Bandung',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2022-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->staffUser = User::factory()->create([
            'name' => 'Agus Karyawan',
            'email' => 'agus@test.com',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole('employee');
    }

    public function test_employee_can_view_corrections_index(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('attendance.corrections.index'));

        $response->assertOk();
    }

    public function test_employee_can_submit_attendance_correction(): void
    {
        $yesterday = CarbonImmutable::now()->subDay()->toDateString();

        $response = $this->actingAs($this->staffUser)
            ->post(route('attendance.corrections.store'), [
                'date' => $yesterday,
                'correction_type' => 'both',
                'requested_clock_in_at' => '08:55',
                'requested_clock_out_at' => '18:10',
                'reason' => 'Lupa clock in dan out karena kendala pemadaman listrik di cabang.',
            ]);

        $response->assertRedirect(route('attendance.corrections.index'));

        $this->assertDatabaseHas('attendance_corrections', [
            'employee_id' => $this->staffEmployee->id,
            'correction_type' => 'both',
            'status' => 'pending',
        ]);
    }

    public function test_employee_cannot_submit_correction_for_future_date(): void
    {
        $tomorrow = CarbonImmutable::now()->addDay()->toDateString();

        $response = $this->actingAs($this->staffUser)
            ->post(route('attendance.corrections.store'), [
                'date' => $tomorrow,
                'correction_type' => 'clock_in',
                'requested_clock_in_at' => '09:00',
                'reason' => 'Mencoba tanggal masa depan',
            ]);

        $response->assertSessionHasErrors('date');
    }

    public function test_employee_cannot_submit_duplicate_pending_correction(): void
    {
        $yesterday = CarbonImmutable::now()->subDay()->toDateString();

        AttendanceCorrection::create([
            'employee_id' => $this->staffEmployee->id,
            'date' => $yesterday,
            'correction_type' => CorrectionType::CLOCK_IN,
            'requested_clock_in_at' => CarbonImmutable::parse($yesterday.' 09:00'),
            'reason' => 'Pengajuan pertama',
            'status' => CorrectionStatus::PENDING,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->post(route('attendance.corrections.store'), [
                'date' => $yesterday,
                'correction_type' => 'clock_out',
                'requested_clock_out_at' => '18:00',
                'reason' => 'Pengajuan kedua duplikat',
            ]);

        $response->assertSessionHasErrors('date');
    }

    public function test_manager_can_approve_correction_and_it_synchronizes_attendance(): void
    {
        $yesterday = CarbonImmutable::now()->subDay()->toDateString();

        // Previous attendance: Clock in at 09:00, but forgot clock out
        $attendance = Attendance::create([
            'employee_id' => $this->staffEmployee->id,
            'date' => $yesterday,
            'shift_id' => $this->shift->id,
            'clock_in_at' => CarbonImmutable::parse($yesterday.' 09:00:00'),
            'status' => AttendanceStatus::PRESENT,
        ]);

        $correction = AttendanceCorrection::create([
            'employee_id' => $this->staffEmployee->id,
            'attendance_id' => $attendance->id,
            'date' => $yesterday,
            'correction_type' => CorrectionType::CLOCK_OUT,
            'requested_clock_out_at' => CarbonImmutable::parse($yesterday.' 18:00:00'),
            'reason' => 'Lupa clock out saat pulang dinas',
            'status' => CorrectionStatus::PENDING,
        ]);

        $response = $this->actingAs($this->managerUser)
            ->post(route('attendance.corrections.approve', $correction->uuid));

        $response->assertRedirect(route('attendance.corrections.show', $correction->uuid));

        // Verify correction is approved
        $correction->refresh();
        $this->assertEquals(CorrectionStatus::APPROVED, $correction->status);
        $this->assertEquals($this->managerUser->id, $correction->approved_by);

        // Verify attendance record has clock_out_at and work_minutes updated
        $attendance->refresh();
        $this->assertNotNull($attendance->clock_out_at);
        $this->assertEquals(540, $attendance->work_minutes); // 9 hours = 540 mins
    }

    public function test_manager_can_reject_correction_with_reason(): void
    {
        $yesterday = CarbonImmutable::now()->subDay()->toDateString();

        $correction = AttendanceCorrection::create([
            'employee_id' => $this->staffEmployee->id,
            'date' => $yesterday,
            'correction_type' => CorrectionType::CLOCK_IN,
            'requested_clock_in_at' => CarbonImmutable::parse($yesterday.' 08:30:00'),
            'reason' => 'Lupa absen masuk',
            'status' => CorrectionStatus::PENDING,
        ]);

        $response = $this->actingAs($this->managerUser)
            ->post(route('attendance.corrections.reject', $correction->uuid), [
                'rejection_reason' => 'Tidak ada konfirmasi kehadiran fisik di kantor pada jam tersebut.',
            ]);

        $response->assertRedirect(route('attendance.corrections.show', $correction->uuid));

        $correction->refresh();
        $this->assertEquals(CorrectionStatus::REJECTED, $correction->status);
        $this->assertEquals('Tidak ada konfirmasi kehadiran fisik di kantor pada jam tersebut.', $correction->rejection_reason);
    }
}
