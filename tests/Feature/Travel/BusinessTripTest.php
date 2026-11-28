<?php

declare(strict_types=1);

namespace Tests\Feature\Travel;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Enums\TransportMode;
use App\Domain\Travel\Models\BusinessTrip;
use App\Models\User;
use Carbon\CarbonImmutable;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT PeopleHub Solusi',
        'legal_name' => 'PT PeopleHub Solusi Nusantara',
        'npwp' => '01.234.567.8-999.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->branch = Branch::create([
        'company_id' => $this->company->id,
        'code' => 'HQ-JKT',
        'name' => 'Head Office Jakarta',
        'latitude' => -6.2088,
        'longitude' => 106.8456,
        'geofence_radius_m' => 100,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $this->department = Department::create([
        'company_id' => $this->company->id,
        'code' => 'AUDIT',
        'name' => 'Internal Audit & Compliance',
        'is_active' => true,
    ]);

    $this->gradeMgr = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-MGR',
        'name' => 'Manager',
        'level' => 2,
    ]);

    $this->gradeStaff = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-STF',
        'name' => 'Senior Auditor',
        'level' => 3,
    ]);

    $this->posManager = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeMgr->id,
        'code' => 'POS-MGR-AUD',
        'name' => 'Audit Manager',
        'is_active' => true,
    ]);

    $this->posAuditor = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->gradeStaff->id,
        'code' => 'POS-AUD-SR',
        'name' => 'Senior Auditor',
        'is_active' => true,
    ]);

    // Manager
    $this->manager = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posManager->id,
        'employee_number' => 'EMP-TRV-MGR',
        'full_name' => 'Bambang Pamungkas',
        'gender' => Gender::MALE,
        'birth_date' => '1985-06-10',
        'national_id' => '3171011006850001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2019-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->managerUser = User::factory()->create(['employee_id' => $this->manager->id, 'name' => 'Bambang Manager']);

    // Staff Auditor (subordinate)
    $this->staff = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posAuditor->id,
        'manager_id' => $this->manager->id,
        'employee_number' => 'EMP-TRV-STF',
        'full_name' => 'Dian Sastro Auditor',
        'gender' => Gender::FEMALE,
        'birth_date' => '1995-03-16',
        'national_id' => '3171011603950002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2021-05-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->staffUser = User::factory()->create(['employee_id' => $this->staff->id, 'name' => 'Dian Auditor']);

    // Other Employee (No relations)
    $this->otherEmp = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->posAuditor->id,
        'employee_number' => 'EMP-TRV-OTH',
        'full_name' => 'Karyawan Lain',
        'gender' => Gender::MALE,
        'birth_date' => '1997-01-01',
        'national_id' => '3171010101970003',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->otherUser = User::factory()->create(['employee_id' => $this->otherEmp->id, 'name' => 'Karyawan Lain']);

    // HR / Finance Admin
    $hrRole = Role::findOrCreate('hr_admin', 'web');
    $this->hrUser = User::factory()->create(['name' => 'HR Finance Admin']);
    $this->hrUser->assignRole($hrRole);
});

test('karyawan dapat mengakses halaman index perjalanan dinas', function () {
    $response = $this->actingAs($this->staffUser)->get(route('business-trips.index'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Travel/Index')
            ->has('personalTrips')
            ->has('stats')
        );
});

test('karyawan dapat mengakses formulir pembuatan permohonan dinas SPPD baru', function () {
    $response = $this->actingAs($this->staffUser)->get(route('business-trips.create'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Travel/Create')
            ->has('transportModes')
        );
});

test('karyawan dapat mengajukan permohonan dinas baru dengan kalkulasi biaya otomatis', function () {
    $departure = CarbonImmutable::now()->addDays(2)->format('Y-m-d');
    $return = CarbonImmutable::now()->addDays(5)->format('Y-m-d'); // 4 days

    $response = $this->actingAs($this->staffUser)->post(route('business-trips.store'), [
        'title' => 'Audit Kepatuhan Operasional Cabang Surabaya',
        'origin' => 'Jakarta',
        'destination' => 'Surabaya',
        'departure_date' => $departure,
        'return_date' => $return,
        'transport_mode' => 'plane',
        'purpose' => 'Melakukan pemeriksaan fisik kas cabang, verifikasi bukti stok gudang, dan interview kepala cabang.',
        'per_diem_daily_rate' => 250000,
        'estimated_transport_cost' => 2200000,
        'estimated_accommodation_cost' => 1500000,
        'estimated_other_cost' => 300000,
        'cash_advance_requested' => 3000000,
    ]);

    $response->assertRedirect(route('business-trips.index'))
        ->assertSessionHas('success');

    $this->assertDatabaseHas('business_trips', [
        'employee_id' => $this->staff->id,
        'title' => 'Audit Kepatuhan Operasional Cabang Surabaya',
        'origin' => 'Jakarta',
        'destination' => 'Surabaya',
        'total_days' => 4,
        'per_diem_daily_rate' => 250000,
        'per_diem_total' => 1000000,
        'total_estimated_cost' => 5000000,
        'cash_advance_requested' => 3000000,
        'status' => BusinessTripStatus::PENDING_MANAGER->value,
    ]);
});

test('pengajuan dinas gagal validasi jika tanggal kembali mendahului tanggal keberangkatan', function () {
    $response = $this->actingAs($this->staffUser)->post(route('business-trips.store'), [
        'title' => 'Dinas Jadwal Keliru',
        'origin' => 'Jakarta',
        'destination' => 'Bandung',
        'departure_date' => '2026-12-10',
        'return_date' => '2026-12-08',
        'transport_mode' => 'train',
        'purpose' => 'Agenda salah tanggal.',
    ]);

    $response->assertSessionHasErrors(['return_date']);
});

test('atasan langsung (manager) dapat menyetujui pengajuan perjalanan dinas tahap 1', function () {
    $trip = BusinessTrip::create([
        'employee_id' => $this->staff->id,
        'title' => 'Supervisi Cabang Medan',
        'origin' => 'Jakarta',
        'destination' => 'Medan',
        'departure_date' => '2026-12-01',
        'return_date' => '2026-12-03',
        'total_days' => 3,
        'transport_mode' => TransportMode::PLANE,
        'purpose' => 'Supervisi pembukaan cabang baru.',
        'per_diem_daily_rate' => 250000,
        'per_diem_total' => 750000,
        'estimated_transport_cost' => 2000000,
        'estimated_accommodation_cost' => 1000000,
        'estimated_other_cost' => 250000,
        'total_estimated_cost' => 4000000,
        'cash_advance_requested' => 3000000,
        'status' => BusinessTripStatus::PENDING_MANAGER,
    ]);

    $response = $this->actingAs($this->managerUser)
        ->post(route('business-trips.approve-manager', $trip->uuid));

    $response->assertSessionHas('success');

    $freshTrip = $trip->fresh();
    expect($freshTrip->status)->toBe(BusinessTripStatus::PENDING_HR_FINANCE)
        ->and($freshTrip->manager_approved_by)->toBe($this->managerUser->id)
        ->and($freshTrip->manager_approved_at)->not->toBeNull();
});

test('hr atau finance dapat menyetujui tahap 2 dan menerbitkan nomor resmi SPPD', function () {
    $trip = BusinessTrip::create([
        'employee_id' => $this->staff->id,
        'title' => 'Audit Regional Semarang',
        'origin' => 'Jakarta',
        'destination' => 'Semarang',
        'departure_date' => '2026-12-05',
        'return_date' => '2026-12-07',
        'total_days' => 3,
        'transport_mode' => TransportMode::TRAIN,
        'purpose' => 'Audit stok regional.',
        'per_diem_daily_rate' => 250000,
        'per_diem_total' => 750000,
        'estimated_transport_cost' => 800000,
        'estimated_accommodation_cost' => 900000,
        'estimated_other_cost' => 200000,
        'total_estimated_cost' => 2650000,
        'cash_advance_requested' => 2000000,
        'status' => BusinessTripStatus::PENDING_HR_FINANCE,
        'manager_approved_by' => $this->managerUser->id,
        'manager_approved_at' => now(),
    ]);

    $response = $this->actingAs($this->hrUser)
        ->post(route('business-trips.approve-finance', $trip->uuid));

    $response->assertSessionHas('success');

    $freshTrip = $trip->fresh();
    expect($freshTrip->status)->toBe(BusinessTripStatus::APPROVED)
        ->and($freshTrip->finance_approved_by)->toBe($this->hrUser->id)
        ->and($freshTrip->finance_approved_at)->not->toBeNull()
        ->and($freshTrip->sppd_number)->not->toBeNull()
        ->and($freshTrip->sppd_number)->toContain('SPPD')
        ->and($freshTrip->sppd_number)->toContain('PH');
});

test('atasan langsung atau hr dapat menolak pengajuan perjalanan dinas dengan alasan wajib', function () {
    $trip = BusinessTrip::create([
        'employee_id' => $this->staff->id,
        'title' => 'Kunjungan Lapangan Solo',
        'origin' => 'Jakarta',
        'destination' => 'Solo',
        'departure_date' => '2026-12-10',
        'return_date' => '2026-12-11',
        'total_days' => 2,
        'transport_mode' => TransportMode::TRAIN,
        'purpose' => 'Kunjungan kerja vendor.',
        'per_diem_daily_rate' => 250000,
        'per_diem_total' => 500000,
        'total_estimated_cost' => 1500000,
        'cash_advance_requested' => 1000000,
        'status' => BusinessTripStatus::PENDING_MANAGER,
    ]);

    $response = $this->actingAs($this->managerUser)
        ->post(route('business-trips.reject', $trip->uuid), [
            'reason' => 'Agenda dapat diselesaikan melalui koordinasi virtual Zoom.',
        ]);

    $response->assertSessionHas('success');

    $freshTrip = $trip->fresh();
    expect($freshTrip->status)->toBe(BusinessTripStatus::REJECTED)
        ->and($freshTrip->rejection_reason)->toBe('Agenda dapat diselesaikan melalui koordinasi virtual Zoom.');
});

test('karyawan atau finance dapat menyelesaikan pertanggungjawaban biaya (SPJ settlement)', function () {
    $trip = BusinessTrip::create([
        'employee_id' => $this->staff->id,
        'sppd_number' => '001/SPPD/AUDIT/PH/XII/2026',
        'title' => 'Audit Lapangan Bandung',
        'origin' => 'Jakarta',
        'destination' => 'Bandung',
        'departure_date' => '2026-12-01',
        'return_date' => '2026-12-02',
        'total_days' => 2,
        'transport_mode' => TransportMode::TRAIN,
        'purpose' => 'Pemeriksaan operasional.',
        'per_diem_daily_rate' => 250000,
        'per_diem_total' => 500000,
        'total_estimated_cost' => 1800000,
        'cash_advance_requested' => 1500000,
        'status' => BusinessTripStatus::APPROVED,
        'manager_approved_by' => $this->managerUser->id,
        'manager_approved_at' => now(),
        'finance_approved_by' => $this->hrUser->id,
        'finance_approved_at' => now(),
    ]);

    $response = $this->actingAs($this->staffUser)
        ->post(route('business-trips.settle', $trip->uuid), [
            'actual_cost' => 1650000,
            'settlement_notes' => 'Terdapat biaya tambahan taksi bandara dan parkir stasiun sebesar Rp 150.000.',
        ]);

    $response->assertSessionHas('success');

    $freshTrip = $trip->fresh();
    expect($freshTrip->status)->toBe(BusinessTripStatus::SETTLED)
        ->and((float) $freshTrip->actual_cost)->toBe(1650000.0)
        ->and($freshTrip->settled_by)->toBe($this->staffUser->id)
        ->and($freshTrip->settled_at)->not->toBeNull()
        ->and($freshTrip->settlement_notes)->toContain('Terdapat biaya tambahan');
});

test('dokumen cetak resmi SPPD dapat diakses untuk pengajuan yang telah disetujui', function () {
    $trip = BusinessTrip::create([
        'employee_id' => $this->staff->id,
        'sppd_number' => '005/SPPD/AUDIT/PH/XII/2026',
        'title' => 'Audit Operasional Bali',
        'origin' => 'Jakarta',
        'destination' => 'Denpasar',
        'departure_date' => '2026-12-15',
        'return_date' => '2026-12-18',
        'total_days' => 4,
        'transport_mode' => TransportMode::PLANE,
        'purpose' => 'Audit resort Bali.',
        'per_diem_daily_rate' => 300000,
        'per_diem_total' => 1200000,
        'total_estimated_cost' => 6000000,
        'cash_advance_requested' => 4500000,
        'status' => BusinessTripStatus::APPROVED,
        'manager_approved_by' => $this->managerUser->id,
        'manager_approved_at' => now(),
        'finance_approved_by' => $this->hrUser->id,
        'finance_approved_at' => now(),
    ]);

    $response = $this->actingAs($this->staffUser)->get(route('business-trips.print', $trip->uuid));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Travel/Print')
            ->has('trip')
        );
});

test('karyawan tanpa wewenang dicegah melihat rincian dinas karyawan lain', function () {
    $trip = BusinessTrip::create([
        'employee_id' => $this->staff->id,
        'title' => 'Audit Rahasia Cabang Malang',
        'origin' => 'Jakarta',
        'destination' => 'Malang',
        'departure_date' => '2026-12-20',
        'return_date' => '2026-12-22',
        'total_days' => 3,
        'transport_mode' => TransportMode::TRAIN,
        'purpose' => 'Pemeriksaan khusus manajemen.',
        'per_diem_daily_rate' => 250000,
        'per_diem_total' => 750000,
        'total_estimated_cost' => 2500000,
        'cash_advance_requested' => 2000000,
        'status' => BusinessTripStatus::PENDING_MANAGER,
    ]);

    $response = $this->actingAs($this->otherUser)->get(route('business-trips.show', $trip->uuid));

    $response->assertForbidden();
});
