<?php

declare(strict_types=1);

namespace Tests\Feature\Helpdesk;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Helpdesk\Enums\TicketCategory;
use App\Domain\Helpdesk\Enums\TicketPriority;
use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Domain\Helpdesk\Models\HelpdeskTicket;
use App\Domain\Helpdesk\Models\TicketMessage;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Grade;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    $this->company = Company::create([
        'name' => 'PT PeopleHub Solusi',
        'legal_name' => 'PT PeopleHub Solusi Nusantara',
        'npwp' => '01.234.567.8-111.000',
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
        'code' => 'TECH',
        'name' => 'Information Technology',
        'is_active' => true,
    ]);

    $this->grade = Grade::create([
        'company_id' => $this->company->id,
        'code' => 'GR-ENG',
        'name' => 'Software Engineer',
        'level' => 3,
    ]);

    $this->position = Position::create([
        'company_id' => $this->company->id,
        'department_id' => $this->department->id,
        'grade_id' => $this->grade->id,
        'code' => 'POS-DEV',
        'name' => 'Software Developer',
        'is_active' => true,
    ]);

    // Employee 1 (Reporter)
    $this->empA = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-HLP-001',
        'full_name' => 'Aditya Pratama',
        'gender' => Gender::MALE,
        'birth_date' => '1996-04-12',
        'national_id' => '3171011204960001',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2021-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->userA = User::factory()->create(['employee_id' => $this->empA->id, 'name' => 'Aditya Pratama']);

    // Employee 2 (Other Employee)
    $this->empB = Employee::create([
        'company_id' => $this->company->id,
        'branch_id' => $this->branch->id,
        'department_id' => $this->department->id,
        'position_id' => $this->position->id,
        'employee_number' => 'EMP-HLP-002',
        'full_name' => 'Budi Sanjaya',
        'gender' => Gender::MALE,
        'birth_date' => '1997-08-20',
        'national_id' => '3171012008970002',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2022-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->userB = User::factory()->create(['employee_id' => $this->empB->id, 'name' => 'Budi Sanjaya']);

    // HR Admin / Investigator
    $hrRole = Role::findOrCreate('hr_admin', 'web');
    $this->hrUser = User::factory()->create(['name' => 'Siti Investigator HR']);
    $this->hrUser->assignRole($hrRole);
});

test('karyawan dapat mengakses halaman index helpdesk', function () {
    $response = $this->actingAs($this->userA)->get(route('helpdesk.index'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Helpdesk/Index')
            ->has('personalTickets')
            ->has('stats')
        );
});

test('karyawan dapat mengakses formulir pengajuan tiket baru', function () {
    $response = $this->actingAs($this->userA)->get(route('helpdesk.create'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Helpdesk/Create')
            ->has('categories')
            ->has('priorities')
        );
});

test('karyawan dapat mengajukan tiket pengaduan umum dengan nomor TKT dan kalkulasi SLA otomatis', function () {
    $response = $this->actingAs($this->userA)->post(route('helpdesk.store'), [
        'subject' => 'AC Ruang Kerja Lantai 3 Tidak Berfungsi',
        'category' => 'facility',
        'priority' => 'medium',
        'description' => 'Suhu udara di area engineering lantai 3 sangat panas sejak pagi karena AC sentral mati.',
        'is_anonymous' => false,
    ]);

    $ticket = HelpdeskTicket::where('subject', 'AC Ruang Kerja Lantai 3 Tidak Berfungsi')->first();
    expect($ticket)->not->toBeNull()
        ->and($ticket->ticket_number)->toStartWith('TKT-')
        ->and($ticket->employee_id)->toBe($this->empA->id)
        ->and($ticket->is_anonymous)->toBeFalse()
        ->and($ticket->category)->toBe(TicketCategory::FACILITY)
        ->and($ticket->priority)->toBe(TicketPriority::MEDIUM)
        ->and($ticket->status)->toBe(TicketStatus::SUBMITTED)
        ->and($ticket->sla_due_at)->not->toBeNull();

    $response->assertRedirect(route('helpdesk.show', $ticket->uuid))
        ->assertSessionHas('success');

    // Pastikan pesan pembuka otomatis tersimpan
    $this->assertDatabaseHas('ticket_messages', [
        'ticket_id' => $ticket->id,
        'sender_type' => 'employee',
        'message' => 'Suhu udara di area engineering lantai 3 sangat panas sejak pagi karena AC sentral mati.',
    ]);
});

test('karyawan dapat mengajukan laporan rahasia anonim whistleblowing dengan format nomor WBS', function () {
    $response = $this->actingAs($this->userA)->post(route('helpdesk.store'), [
        'subject' => 'Laporan Dugaan Gratifikasi Pengadaan Server Vendor X',
        'category' => 'fraud_ethics',
        'priority' => 'urgent',
        'description' => 'Terdapat indikasi penerimaan barang mewah oleh tim procurement dari salah satu vendor lelang server.',
        'is_anonymous' => true,
        'reporter_name_alias' => 'Saksi Rahasia 07',
    ]);

    $ticket = HelpdeskTicket::where('subject', 'Laporan Dugaan Gratifikasi Pengadaan Server Vendor X')->first();
    expect($ticket)->not->toBeNull()
        ->and($ticket->ticket_number)->toStartWith('WBS-')
        ->and($ticket->is_anonymous)->toBeTrue()
        ->and($ticket->employee_id)->toBeNull()
        ->and($ticket->reporter_name_alias)->toBe('Saksi Rahasia 07')
        ->and($ticket->category)->toBe(TicketCategory::FRAUD_ETHICS)
        ->and($ticket->priority)->toBe(TicketPriority::URGENT);

    $response->assertRedirect(route('helpdesk.show', $ticket->uuid));
});

test('hr admin dapat melihat seluruh tiket pada tab manajemen', function () {
    HelpdeskTicket::create([
        'ticket_number' => 'TKT-2026-901',
        'employee_id' => $this->empA->id,
        'subject' => 'Tiket Masalah Keyboard',
        'category' => TicketCategory::FACILITY,
        'priority' => TicketPriority::LOW,
        'status' => TicketStatus::SUBMITTED,
        'description' => 'Keyboard mekanik rusak.',
    ]);

    $response = $this->actingAs($this->hrUser)->get(route('helpdesk.index'));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Helpdesk/Index')
            ->where('isHrLegal', true)
            ->has('allTickets')
        );
});

test('hr admin dapat menugaskan tiket kepada investigator internal', function () {
    $ticket = HelpdeskTicket::create([
        'ticket_number' => 'TKT-2026-902',
        'employee_id' => $this->empA->id,
        'subject' => 'Tiket Investigasi Kebijakan Cuti',
        'category' => TicketCategory::HR_POLICY,
        'priority' => TicketPriority::MEDIUM,
        'status' => TicketStatus::SUBMITTED,
        'description' => 'Pertanyaan hak cuti melahirkan.',
    ]);

    $response = $this->actingAs($this->hrUser)->post(route('helpdesk.assign', $ticket->uuid), [
        'assigned_to' => $this->hrUser->id,
    ]);

    $response->assertSessionHas('success');

    $fresh = $ticket->fresh();
    expect($fresh->assigned_to)->toBe($this->hrUser->id)
        ->and($fresh->status)->toBe(TicketStatus::ASSIGNED);

    $this->assertDatabaseHas('ticket_messages', [
        'ticket_id' => $ticket->id,
        'sender_type' => 'system',
    ]);
});

test('pelapor dan investigator dapat bertukar pesan dalam thread tiket', function () {
    $ticket = HelpdeskTicket::create([
        'ticket_number' => 'TKT-2026-903',
        'employee_id' => $this->empA->id,
        'subject' => 'Kendala Jaringan VPN Kantor',
        'category' => TicketCategory::FACILITY,
        'priority' => TicketPriority::HIGH,
        'status' => TicketStatus::ASSIGNED,
        'assigned_to' => $this->hrUser->id,
        'description' => 'VPN terputus setiap 10 menit.',
    ]);

    // Karyawan kirim tanggapan
    $response = $this->actingAs($this->userA)->post(route('helpdesk.message', $ticket->uuid), [
        'message' => 'Lampiran tangkapan layar log error koneksi VPN.',
    ]);
    $response->assertSessionHas('success');

    // Investigator kirim tanggapan
    $responseInvestigator = $this->actingAs($this->hrUser)->post(route('helpdesk.message', $ticket->uuid), [
        'message' => 'Terima kasih, tim jaringan sedang mereset profile akun Anda.',
    ]);
    $responseInvestigator->assertSessionHas('success');

    expect($ticket->messages()->count())->toBe(2);
});

test('catatan internal khusus hr tersimpan dan disembunyikan dari pelapor biasa', function () {
    $ticket = HelpdeskTicket::create([
        'ticket_number' => 'TKT-2026-904',
        'employee_id' => $this->empA->id,
        'subject' => 'Kasus Disiplin Internal',
        'category' => TicketCategory::WORKPLACE_GRIEVANCE,
        'priority' => TicketPriority::HIGH,
        'status' => TicketStatus::IN_INVESTIGATION,
        'assigned_to' => $this->hrUser->id,
        'description' => 'Laporan perselisihan jam kerja.',
    ]);

    // HR membuat internal note
    $response = $this->actingAs($this->hrUser)->post(route('helpdesk.message', $ticket->uuid), [
        'message' => 'Catatan Rahasia: Telah dikonfirmasi dengan atasan divisi terkait rekaman CCTV.',
        'is_internal_note' => true,
    ]);
    $response->assertSessionHas('success');

    $this->assertDatabaseHas('ticket_messages', [
        'ticket_id' => $ticket->id,
        'is_internal_note' => true,
        'message' => 'Catatan Rahasia: Telah dikonfirmasi dengan atasan divisi terkait rekaman CCTV.',
    ]);

    // Karyawan pelapor membuka detail tiket: catatan internal TIDAK ada
    $responseEmployee = $this->actingAs($this->userA)->get(route('helpdesk.show', $ticket->uuid));
    $responseEmployee->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Helpdesk/Show')
            ->where('messages', fn ($messages) => count($messages) === 0)
        );

    // HR membuka detail tiket: catatan internal ADA
    $responseHR = $this->actingAs($this->hrUser)->get(route('helpdesk.show', $ticket->uuid));
    $responseHR->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Helpdesk/Show')
            ->where('messages', fn ($messages) => count($messages) === 1 && $messages[0]['is_internal_note'] === true)
        );
});

test('investigator atau hr admin dapat menyelesaikan pengaduan dengan catatan solusi', function () {
    $ticket = HelpdeskTicket::create([
        'ticket_number' => 'TKT-2026-905',
        'employee_id' => $this->empA->id,
        'subject' => 'Penggantian Kursi Kerja Rusak',
        'category' => TicketCategory::FACILITY,
        'priority' => TicketPriority::LOW,
        'status' => TicketStatus::IN_INVESTIGATION,
        'assigned_to' => $this->hrUser->id,
        'description' => 'Tuas hidrolik kursi kerja patah.',
    ]);

    $response = $this->actingAs($this->hrUser)->post(route('helpdesk.resolve', $ticket->uuid), [
        'resolution_notes' => 'Kursi baru ergonomis telah dikirimkan ke meja kerja lantai 3 nomor meja 42.',
    ]);

    $response->assertSessionHas('success');

    $fresh = $ticket->fresh();
    expect($fresh->status)->toBe(TicketStatus::RESOLVED)
        ->and($fresh->resolved_by)->toBe($this->hrUser->id)
        ->and($fresh->resolved_at)->not->toBeNull()
        ->and($fresh->resolution_notes)->toContain('Kursi baru ergonomis');
});

test('karyawan lain tanpa wewenang dicegah mengakses tiket orang lain', function () {
    $ticket = HelpdeskTicket::create([
        'ticket_number' => 'TKT-2026-906',
        'employee_id' => $this->empA->id,
        'subject' => 'Tiket Sangat Rahasia Aditya',
        'category' => TicketCategory::WORKPLACE_GRIEVANCE,
        'priority' => TicketPriority::HIGH,
        'status' => TicketStatus::SUBMITTED,
        'description' => 'Pengaduan rahasia pribadi.',
    ]);

    $response = $this->actingAs($this->userB)->get(route('helpdesk.show', $ticket->uuid));

    $response->assertForbidden();
});
