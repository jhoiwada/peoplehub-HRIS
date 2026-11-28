<?php

declare(strict_types=1);

namespace Tests\Feature\Overtime;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Domain\Overtime\Actions\ApproveOvertimeAction;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Enums\ToilDurationType;
use App\Domain\Overtime\Enums\ToilLedgerType;
use App\Domain\Overtime\Enums\ToilRequestStatus;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Overtime\Models\ToilBalance;
use App\Domain\Overtime\Models\ToilLedger;
use App\Domain\Overtime\Models\ToilRequest;
use App\Models\User;
use Carbon\CarbonImmutable;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT Toil Test',
        'legal_name' => 'PT Toil Test Indonesia',
        'npwp' => '01.234.567.8-555.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'JKT-TOIL',
        'name' => 'Head Office Jakarta',
        'latitude' => -6.2088,
        'longitude' => 106.8456,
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
        'code' => 'POS-MGR-OPS',
        'name' => 'Operations Manager',
        'is_active' => true,
    ]);

    $this->posStaff = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeStaff->id,
        'code' => 'POS-STAFF-OPS',
        'name' => 'Operations Officer',
        'is_active' => true,
    ]);

    $this->manager = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posMgr->id,
        'employee_number' => 'EMP-TOIL-MGR',
        'full_name' => 'Budi Santoso',
        'gender' => Gender::MALE,
        'birth_date' => '1985-04-12',
        'national_id' => '3171011204850001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2020-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->managerUser = User::factory()->create([
        'employee_id' => $this->manager->id,
        'name' => 'Budi Manager',
    ]);

    $this->staff = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posStaff->id,
        'manager_id' => $this->manager->id,
        'employee_number' => 'EMP-TOIL-STF',
        'full_name' => 'Dewi Lestari',
        'gender' => Gender::FEMALE,
        'birth_date' => '1996-08-20',
        'national_id' => '3171012008960002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-02-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $this->staffUser = User::factory()->create([
        'employee_id' => $this->staff->id,
        'name' => 'Dewi Staff',
    ]);
});

test('persetujuan lembur compensatory_off otomatis mengkredit saldo toil karyawan', function () {
    $overtime = Overtime::create([
        'employee_id' => $this->staff->id,
        'date' => CarbonImmutable::now()->toDateString(),
        'start_time' => '17:00:00',
        'end_time' => '19:00:00',
        'duration_minutes' => 120,
        'is_holiday' => false,
        'multiplier_hours' => 3.0,
        'hourly_rate' => 30000,
        'calculated_amount' => 90000,
        'compensation_type' => OvertimeCompensationType::COMPENSATORY_OFF,
        'reason' => 'Pekerjaan akhir bulan sistem',
        'status' => OvertimeStatus::PENDING,
    ]);

    $action = app(ApproveOvertimeAction::class);
    $approvedOvertime = $action->execute($overtime, $this->managerUser);

    expect($approvedOvertime->status)->toBe(OvertimeStatus::APPROVED);

    $balance = ToilBalance::where('employee_id', $this->staff->id)->first();
    expect($balance)->not->toBeNull();
    expect((float) $balance->balance_hours)->toBe(3.0);
    expect((float) $balance->total_earned_hours)->toBe(3.0);

    $ledger = ToilLedger::where('employee_id', $this->staff->id)
        ->where('overtime_id', $overtime->id)
        ->first();

    expect($ledger)->not->toBeNull();
    expect($ledger->type)->toBe(ToilLedgerType::CREDIT);
    expect((float) $ledger->hours)->toBe(3.0);
    expect((float) $ledger->balance_after)->toBe(3.0);
    expect($ledger->expires_at)->not->toBeNull();
});

test('karyawan dapat melihat dashboard saldo toil dan riwayat mutasi', function () {
    ToilBalance::create([
        'employee_id' => $this->staff->id,
        'balance_hours' => 12.0,
        'total_earned_hours' => 16.0,
        'total_used_hours' => 4.0,
        'total_expired_hours' => 0.0,
    ]);

    $response = $this->actingAs($this->staffUser)->get(route('overtime.toil.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Overtime/Toil/Index')
        ->has('balance')
        ->where('balance.balance_hours', fn ($val) => (float) $val === 12.0)
        ->where('balance.total_earned_hours', fn ($val) => (float) $val === 16.0)
        ->has('ledgers')
        ->has('personalRequests')
    );
});

test('karyawan dapat mengajukan istirahat pengganti jika saldo mencukupi', function () {
    ToilBalance::create([
        'employee_id' => $this->staff->id,
        'balance_hours' => 8.0,
        'total_earned_hours' => 8.0,
        'total_used_hours' => 0.0,
        'total_expired_hours' => 0.0,
    ]);

    $response = $this->actingAs($this->staffUser)->post(route('overtime.toil.store'), [
        'date' => CarbonImmutable::now()->addDays(2)->toDateString(),
        'duration_type' => 'full_day',
        'reason' => 'Istirahat pengganti lembur akhir pekan kemarin',
    ]);

    $response->assertRedirect(route('overtime.toil.index'));

    $toilRequest = ToilRequest::where('employee_id', $this->staff->id)->first();
    expect($toilRequest)->not->toBeNull();
    expect($toilRequest->duration_type)->toBe(ToilDurationType::FULL_DAY);
    expect((float) $toilRequest->hours_requested)->toBe(8.0);
    expect($toilRequest->status)->toBe(ToilRequestStatus::PENDING);
});

test('pengajuan istirahat pengganti gagal jika saldo toil tidak mencukupi', function () {
    ToilBalance::create([
        'employee_id' => $this->staff->id,
        'balance_hours' => 3.0,
        'total_earned_hours' => 3.0,
        'total_used_hours' => 0.0,
        'total_expired_hours' => 0.0,
    ]);

    $response = $this->actingAs($this->staffUser)->post(route('overtime.toil.store'), [
        'date' => CarbonImmutable::now()->addDays(2)->toDateString(),
        'duration_type' => 'full_day',
        'reason' => 'Istirahat pengganti',
    ]);

    $response->assertSessionHasErrors('hours_requested');
    expect(ToilRequest::where('employee_id', $this->staff->id)->count())->toBe(0);
});

test('atasan dapat menyetujui permohonan toil dan saldo otomatis dipotong', function () {
    $balance = ToilBalance::create([
        'employee_id' => $this->staff->id,
        'balance_hours' => 12.0,
        'total_earned_hours' => 12.0,
        'total_used_hours' => 0.0,
        'total_expired_hours' => 0.0,
    ]);

    $toilRequest = ToilRequest::create([
        'employee_id' => $this->staff->id,
        'date' => CarbonImmutable::now()->addDays(1)->toDateString(),
        'duration_type' => ToilDurationType::HALF_DAY,
        'hours_requested' => 4.0,
        'reason' => 'Istirahat setengah hari',
        'status' => ToilRequestStatus::PENDING,
    ]);

    $response = $this->actingAs($this->managerUser)
        ->post(route('overtime.toil.approve', $toilRequest->uuid));

    $response->assertSessionHas('success');

    $toilRequest->refresh();
    expect($toilRequest->status)->toBe(ToilRequestStatus::APPROVED);
    expect($toilRequest->approved_by)->toBe($this->managerUser->id);

    $balance->refresh();
    expect((float) $balance->balance_hours)->toBe(8.0);
    expect((float) $balance->total_used_hours)->toBe(4.0);

    $ledger = ToilLedger::where('toil_request_id', $toilRequest->id)->first();
    expect($ledger)->not->toBeNull();
    expect($ledger->type)->toBe(ToilLedgerType::DEBIT);
    expect((float) $ledger->hours)->toBe(4.0);
    expect((float) $ledger->balance_after)->toBe(8.0);
});

test('atasan dapat menolak permohonan toil dengan alasan', function () {
    $balance = ToilBalance::create([
        'employee_id' => $this->staff->id,
        'balance_hours' => 8.0,
        'total_earned_hours' => 8.0,
        'total_used_hours' => 0.0,
        'total_expired_hours' => 0.0,
    ]);

    $toilRequest = ToilRequest::create([
        'employee_id' => $this->staff->id,
        'date' => CarbonImmutable::now()->addDays(1)->toDateString(),
        'duration_type' => ToilDurationType::FULL_DAY,
        'hours_requested' => 8.0,
        'reason' => 'Istirahat 1 hari',
        'status' => ToilRequestStatus::PENDING,
    ]);

    $response = $this->actingAs($this->managerUser)
        ->post(route('overtime.toil.reject', $toilRequest->uuid), [
            'reason' => 'Sedang ada deployment penting di divisi operasional.',
        ]);

    $response->assertSessionHas('success');

    $toilRequest->refresh();
    expect($toilRequest->status)->toBe(ToilRequestStatus::REJECTED);
    expect($toilRequest->rejection_reason)->toBe('Sedang ada deployment penting di divisi operasional.');

    // Saldo tidak boleh berubah
    $balance->refresh();
    expect((float) $balance->balance_hours)->toBe(8.0);
    expect((float) $balance->total_used_hours)->toBe(0.0);
});

test('karyawan tanpa wewenang ditolak saat mencoba menyetujui toil orang lain', function () {
    $otherStaff = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posStaff->id,
        'employee_number' => 'EMP-OTHER',
        'full_name' => 'Other Staff',
        'gender' => Gender::MALE,
        'birth_date' => '1998-01-01',
        'national_id' => '3171010101980001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2023-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);

    $otherUser = User::factory()->create([
        'employee_id' => $otherStaff->id,
    ]);

    $toilRequest = ToilRequest::create([
        'employee_id' => $this->staff->id,
        'date' => CarbonImmutable::now()->addDays(1)->toDateString(),
        'duration_type' => ToilDurationType::HALF_DAY,
        'hours_requested' => 4.0,
        'reason' => 'Istirahat',
        'status' => ToilRequestStatus::PENDING,
    ]);

    $response = $this->actingAs($otherUser)
        ->post(route('overtime.toil.approve', $toilRequest->uuid));

    $response->assertSessionHasErrors('approval');
    expect($toilRequest->fresh()->status)->toBe(ToilRequestStatus::PENDING);
});
