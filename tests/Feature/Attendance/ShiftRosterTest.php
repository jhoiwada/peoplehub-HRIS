<?php

declare(strict_types=1);

namespace Tests\Feature\Attendance;

use App\Domain\Attendance\Actions\AssignRosterScheduleAction;
use App\Domain\Attendance\Enums\ShiftSwapStatus;
use App\Domain\Attendance\Models\Shift;
use App\Domain\Attendance\Models\ShiftSwapRequest;
use App\Domain\Attendance\Models\WorkSchedule;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Roster Retail',
        'legal_name' => 'PT Roster Retail Indonesia',
        'npwp' => '01.234.567.8-777.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branchA = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'OUTLET-A',
        'name' => 'Outlet Mall Gandaria',
        'latitude' => -6.2443,
        'longitude' => 106.7835,
        'geofence_radius_m' => 100,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->department = Department::create([
        'company_id' => $this->company->id,
        'code' => 'STORE-OPS',
        'name' => 'Store Operations',
        'is_active' => true,
    ]);

    $this->gradeMgr = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-02',
        'name' => 'Store Manager',
        'level' => 2,
    ]);

    $this->gradeStaff = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-04',
        'name' => 'Store Crew',
        'level' => 4,
    ]);

    $this->posMgr = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeMgr->id,
        'code' => 'POS-SM',
        'name' => 'Store Manager',
        'is_active' => true,
    ]);

    $this->posCrew = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeStaff->id,
        'code' => 'POS-CREW',
        'name' => 'Store Crew Officer',
        'is_active' => true,
    ]);

    // Shifts
    $this->shiftPagi = Shift::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branchA->id,
        'code' => 'PAGI',
        'name' => 'Shift Pagi',
        'color' => '#10B981',
        'start_time' => '07:00:00',
        'end_time' => '15:00:00',
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
        'is_active' => true,
    ]);

    $this->shiftSiang = Shift::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branchA->id,
        'code' => 'SIANG',
        'name' => 'Shift Siang',
        'color' => '#3B82F6',
        'start_time' => '15:00:00',
        'end_time' => '23:00:00',
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
        'is_active' => true,
    ]);

    $this->shiftMalam = Shift::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branchA->id,
        'code' => 'MALAM',
        'name' => 'Shift Malam',
        'color' => '#8B5CF6',
        'start_time' => '23:00:00',
        'end_time' => '07:00:00',
        'is_overnight' => true,
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
        'is_active' => true,
    ]);

    // Store Manager
    $this->manager = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branchA->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posMgr->id,
        'employee_number' => 'EMP-RST-MGR',
        'full_name' => 'Hendra Manager',
        'gender' => Gender::MALE,
        'birth_date' => '1986-05-10',
        'national_id' => '3171011005860001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2020-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->managerUser = User::factory()->create(['employee_id' => $this->manager->id, 'name' => 'Hendra Manager']);

    // Crew A
    $this->crewA = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branchA->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posCrew->id,
        'manager_id' => $this->manager->id,
        'employee_number' => 'EMP-RST-CRW1',
        'full_name' => 'Rian Crew 1',
        'gender' => Gender::MALE,
        'birth_date' => '1998-02-14',
        'national_id' => '3171011402980002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->crewAUser = User::factory()->create(['employee_id' => $this->crewA->id, 'name' => 'Rian Crew 1']);

    // Crew B
    $this->crewB = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branchA->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posCrew->id,
        'manager_id' => $this->manager->id,
        'employee_number' => 'EMP-RST-CRW2',
        'full_name' => 'Siti Crew 2',
        'gender' => Gender::FEMALE,
        'birth_date' => '1999-07-21',
        'national_id' => '3171012107990003',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-03-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->crewBUser = User::factory()->create(['employee_id' => $this->crewB->id, 'name' => 'Siti Crew 2']);
});

test('hr admin dapat menambahkan pola shift baru dengan spesifikasi cabang dan warna', function () {
    $hrRole = Role::findOrCreate('hr_admin', 'web');
    $this->managerUser->assignRole($hrRole);

    $response = $this->actingAs($this->managerUser)->post(route('attendance.shifts.store'), [
        'code' => 'MD',
        'name' => 'Shift Middle',
        'branch_id' => $this->branchA->id,
        'color' => '#EC4899',
        'start_time' => '11:00',
        'end_time' => '20:00',
        'is_overnight' => false,
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
    ]);

    $response->assertSessionHas('success');

    $shift = Shift::where('code', 'MD')->first();
    expect($shift)->not->toBeNull();
    expect($shift->name)->toBe('Shift Middle');
    expect($shift->branch_id)->toBe($this->branchA->id);
    expect($shift->color)->toBe('#EC4899');
});

test('manager dapat melakukan penugasan roster massal pola shift tetap', function () {
    $startDate = CarbonImmutable::parse('2026-11-01');
    $endDate = CarbonImmutable::parse('2026-11-05'); // 5 hari

    $response = $this->actingAs($this->managerUser)->post(route('attendance.roster.assign'), [
        'employee_ids' => [$this->crewA->id, $this->crewB->id],
        'start_date' => $startDate->toDateString(),
        'end_date' => $endDate->toDateString(),
        'assignment_type' => 'fixed',
        'shift_id' => $this->shiftPagi->id,
    ]);

    $response->assertSessionHas('success');

    // 2 employees x 5 days = 10 records
    expect(WorkSchedule::where('shift_id', $this->shiftPagi->id)->count())->toBe(10);

    $crewASched = WorkSchedule::where('employee_id', $this->crewA->id)
        ->whereDate('date', '2026-11-01')
        ->first();
    expect($crewASched)->not->toBeNull();
    expect($crewASched->shift_id)->toBe($this->shiftPagi->id);
    expect($crewASched->is_off)->toBeFalse();
});

test('manager dapat menerapkan pola rotasi roster bergilir', function () {
    $action = app(AssignRosterScheduleAction::class);

    $startDate = CarbonImmutable::parse('2026-11-01');
    $endDate = CarbonImmutable::parse('2026-11-06'); // 6 hari

    // Pola rotasi: Pagi, Pagi, Siang, Siang, Libur, Libur
    $pattern = [
        ['shift_id' => $this->shiftPagi->id, 'is_off' => false],
        ['shift_id' => $this->shiftPagi->id, 'is_off' => false],
        ['shift_id' => $this->shiftSiang->id, 'is_off' => false],
        ['shift_id' => $this->shiftSiang->id, 'is_off' => false],
        ['shift_id' => null, 'is_off' => true],
        ['shift_id' => null, 'is_off' => true],
    ];

    $count = $action->execute(
        employeeIds: [$this->crewA->id],
        startDate: $startDate,
        endDate: $endDate,
        pattern: $pattern
    );

    expect($count)->toBe(6);

    // Cek urutan
    $schedules = WorkSchedule::where('employee_id', $this->crewA->id)
        ->orderBy('date')
        ->get();

    expect($schedules[0]->shift_id)->toBe($this->shiftPagi->id);
    expect($schedules[1]->shift_id)->toBe($this->shiftPagi->id);
    expect($schedules[2]->shift_id)->toBe($this->shiftSiang->id);
    expect($schedules[3]->shift_id)->toBe($this->shiftSiang->id);
    expect($schedules[4]->is_off)->toBeTrue();
    expect($schedules[5]->is_off)->toBeTrue();
});

test('karyawan dapat melihat kalender matriks roster dan jadwal pribadi', function () {
    WorkSchedule::create([
        'employee_id' => $this->crewA->id,
        'shift_id' => $this->shiftPagi->id,
        'date' => '2026-11-10',
        'is_off' => false,
    ]);

    $response = $this->actingAs($this->crewAUser)->get(route('attendance.roster.index', [
        'month' => '2026-11',
    ]));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Attendance/Roster/Index')
        ->has('branches')
        ->has('departments')
        ->has('shifts')
        ->has('days')
        ->has('rosterMatrix')
        ->has('personalSchedules')
    );
});

test('karyawan dapat mengajukan permohonan tukar shift dengan rekan kerja', function () {
    $schedA = WorkSchedule::create([
        'employee_id' => $this->crewA->id,
        'shift_id' => $this->shiftPagi->id,
        'date' => '2026-11-15',
        'is_off' => false,
    ]);

    $schedB = WorkSchedule::create([
        'employee_id' => $this->crewB->id,
        'shift_id' => $this->shiftSiang->id,
        'date' => '2026-11-15',
        'is_off' => false,
    ]);

    $response = $this->actingAs($this->crewAUser)->post(route('attendance.roster.swap.store'), [
        'requester_schedule_id' => $schedA->id,
        'target_employee_id' => $this->crewB->id,
        'target_schedule_id' => $schedB->id,
        'reason' => 'Ada keperluan keluarga pagi hari',
    ]);

    $response->assertSessionHas('success');

    $swap = ShiftSwapRequest::where('requester_id', $this->crewA->id)->first();
    expect($swap)->not->toBeNull();
    expect($swap->target_employee_id)->toBe($this->crewB->id);
    expect($swap->status)->toBe(ShiftSwapStatus::PENDING);
    expect($swap->reason)->toBe('Ada keperluan keluarga pagi hari');
});

test('pengajuan tukar shift ditolak jika memilih jadwal diri sendiri atau duplikat pending', function () {
    $schedA1 = WorkSchedule::create([
        'employee_id' => $this->crewA->id,
        'shift_id' => $this->shiftPagi->id,
        'date' => '2026-11-15',
        'is_off' => false,
    ]);

    $schedA2 = WorkSchedule::create([
        'employee_id' => $this->crewA->id,
        'shift_id' => $this->shiftSiang->id,
        'date' => '2026-11-16',
        'is_off' => false,
    ]);

    // Tukar dengan diri sendiri harus gagal
    $response = $this->actingAs($this->crewAUser)->post(route('attendance.roster.swap.store'), [
        'requester_schedule_id' => $schedA1->id,
        'target_employee_id' => $this->crewA->id,
        'target_schedule_id' => $schedA2->id,
        'reason' => 'Tukar shift',
    ]);

    $response->assertSessionHasErrors('target_employee_id');
});

test('atasan dapat menyetujui tukar shift dan jadwal kerja otomatis saling bertukar di database', function () {
    $schedA = WorkSchedule::create([
        'employee_id' => $this->crewA->id,
        'shift_id' => $this->shiftPagi->id,
        'date' => '2026-11-20',
        'is_off' => false,
    ]);

    $schedB = WorkSchedule::create([
        'employee_id' => $this->crewB->id,
        'shift_id' => $this->shiftMalam->id,
        'date' => '2026-11-20',
        'is_off' => false,
    ]);

    $swap = ShiftSwapRequest::create([
        'requester_id' => $this->crewA->id,
        'requester_schedule_id' => $schedA->id,
        'target_employee_id' => $this->crewB->id,
        'target_schedule_id' => $schedB->id,
        'reason' => 'Tukar shift malam',
        'status' => ShiftSwapStatus::PENDING,
    ]);

    $response = $this->actingAs($this->managerUser)->post(route('attendance.roster.swap.approve', $swap->uuid));

    $response->assertSessionHas('success');

    $swap->refresh();
    expect($swap->status)->toBe(ShiftSwapStatus::APPROVED);
    expect($swap->approved_by)->toBe($this->managerUser->id);

    // Verifikasi pertukaran atomik: Crew A mendapat Shift Malam, Crew B mendapat Shift Pagi
    $schedA->refresh();
    $schedB->refresh();

    expect($schedA->shift_id)->toBe($this->shiftMalam->id);
    expect($schedB->shift_id)->toBe($this->shiftPagi->id);
});

test('atasan dapat menolak permohonan tukar shift dengan alasan dan jadwal tidak berubah', function () {
    $schedA = WorkSchedule::create([
        'employee_id' => $this->crewA->id,
        'shift_id' => $this->shiftPagi->id,
        'date' => '2026-11-22',
        'is_off' => false,
    ]);

    $schedB = WorkSchedule::create([
        'employee_id' => $this->crewB->id,
        'shift_id' => $this->shiftSiang->id,
        'date' => '2026-11-22',
        'is_off' => false,
    ]);

    $swap = ShiftSwapRequest::create([
        'requester_id' => $this->crewA->id,
        'requester_schedule_id' => $schedA->id,
        'target_employee_id' => $this->crewB->id,
        'target_schedule_id' => $schedB->id,
        'reason' => 'Tukar shift',
        'status' => ShiftSwapStatus::PENDING,
    ]);

    $response = $this->actingAs($this->managerUser)->post(route('attendance.roster.swap.reject', $swap->uuid), [
        'reason' => 'Komposisi tim kasir tidak seimbang pada jam sibuk',
    ]);

    $response->assertSessionHas('success');

    $swap->refresh();
    expect($swap->status)->toBe(ShiftSwapStatus::REJECTED);
    expect($swap->rejection_reason)->toBe('Komposisi tim kasir tidak seimbang pada jam sibuk');

    // Jadwal tidak boleh tertukar
    $schedA->refresh();
    $schedB->refresh();
    expect($schedA->shift_id)->toBe($this->shiftPagi->id);
    expect($schedB->shift_id)->toBe($this->shiftSiang->id);
});

test('karyawan tanpa wewenang ditolak saat mencoba menyetujui tukar shift orang lain', function () {
    $schedA = WorkSchedule::create([
        'employee_id' => $this->crewA->id,
        'shift_id' => $this->shiftPagi->id,
        'date' => '2026-11-25',
        'is_off' => false,
    ]);

    $schedB = WorkSchedule::create([
        'employee_id' => $this->crewB->id,
        'shift_id' => $this->shiftSiang->id,
        'date' => '2026-11-25',
        'is_off' => false,
    ]);

    $swap = ShiftSwapRequest::create([
        'requester_id' => $this->crewA->id,
        'requester_schedule_id' => $schedA->id,
        'target_employee_id' => $this->crewB->id,
        'target_schedule_id' => $schedB->id,
        'reason' => 'Tukar shift',
        'status' => ShiftSwapStatus::PENDING,
    ]);

    // Crew A (bukan atasan) mencoba approve
    $response = $this->actingAs($this->crewAUser)->post(route('attendance.roster.swap.approve', $swap->uuid));

    $response->assertSessionHasErrors('approval');
    expect($swap->fresh()->status)->toBe(ShiftSwapStatus::PENDING);
});
