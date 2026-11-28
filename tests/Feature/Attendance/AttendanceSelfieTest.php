<?php

declare(strict_types=1);

use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\Shift;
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
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    Storage::fake('local');
    Role::firstOrCreate(['name' => 'hr_admin']);
    Role::firstOrCreate(['name' => 'employee']);

    $company = Company::create([
        'name' => 'PT Presensi Test',
        'legal_name' => 'PT Presensi Test Mandiri',
        'npwp' => '02.111.222.3-444.000',
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $branch = Branch::create([
        'company_id' => $company->id,
        'code' => 'JKT-P',
        'name' => 'Jakarta',
        'latitude' => -6.2088,
        'longitude' => 106.8456,
        'geofence_radius_m' => 200,
        'timezone' => 'Asia/Jakarta',
        'is_active' => true,
    ]);

    $dept = Department::create([
        'company_id' => $company->id,
        'code' => 'OPS',
        'name' => 'Operasional',
        'is_active' => true,
    ]);

    $grade = Grade::create([
        'company_id' => $company->id,
        'code' => 'G1',
        'name' => 'Staf',
        'level' => 1,
    ]);

    $pos = Position::create([
        'company_id' => $company->id,
        'department_id' => $dept->id,
        'grade_id' => $grade->id,
        'code' => 'STF',
        'name' => 'Staf Ops',
        'is_active' => true,
    ]);

    Shift::create([
        'company_id' => $company->id,
        'branch_id' => $branch->id,
        'code' => 'REG',
        'name' => 'Reguler',
        'start_time' => '08:00:00',
        'end_time' => '17:00:00',
        'break_minutes' => 60,
        'late_tolerance_min' => 15,
        'early_leave_tolerance_min' => 0,
        'is_active' => true,
    ]);

    $this->user = User::factory()->create();
    $this->user->assignRole('employee');
    $this->emp = Employee::create([
        'company_id' => $company->id,
        'branch_id' => $branch->id,
        'department_id' => $dept->id,
        'position_id' => $pos->id,
        'employee_number' => 'ATT-001',
        'full_name' => 'Citra Dewi',
        'email_work' => $this->user->email,
        'phone' => '08111111111',
        'gender' => Gender::FEMALE,
        'birth_date' => '1995-05-15',
        'national_id' => '3171011505950021',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2024-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->user->update(['employee_id' => $this->emp->id]);

    $this->otherUser = User::factory()->create();
    $this->otherUser->assignRole('employee');
    $this->otherEmp = Employee::create([
        'company_id' => $company->id,
        'branch_id' => $branch->id,
        'department_id' => $dept->id,
        'position_id' => $pos->id,
        'employee_number' => 'ATT-002',
        'full_name' => 'Rizky Pratama',
        'email_work' => $this->otherUser->email,
        'phone' => '08222222222',
        'gender' => Gender::MALE,
        'birth_date' => '1994-03-10',
        'national_id' => '3171011003940022',
        'employment_status' => EmploymentStatus::PERMANENT,
        'join_date' => '2024-01-01',
        'status' => EmployeeStatus::ACTIVE,
    ]);
    $this->otherUser->update(['employee_id' => $this->otherEmp->id]);

    $this->hrUser = User::factory()->create();
    $this->hrUser->assignRole('hr_admin');
});

test('employee can clock in without photo and clock out cleanly', function () {
    $this->actingAs($this->user)
        ->post(route('attendance.clock-in'), [
            'latitude' => -6.2088,
            'longitude' => 106.8456,
        ])
        ->assertSessionHasNoErrors();

    $att = Attendance::where('employee_id', $this->emp->id)->firstOrFail();
    expect($att->clock_in_photo_path)->toBeNull();

    $this->actingAs($this->user)
        ->post(route('attendance.clock-out'), [
            'latitude' => -6.2088,
            'longitude' => 106.8456,
        ])
        ->assertSessionHasNoErrors();

    expect($att->fresh()->clock_out_at)->not->toBeNull();
});

test('employee can clock in with valid selfie and photo access is protected from IDOR', function () {
    $file = UploadedFile::fake()->image('selfie.jpg', 400, 400);

    $this->actingAs($this->user)
        ->post(route('attendance.clock-in'), [
            'latitude' => -6.2088,
            'longitude' => 106.8456,
            'photo' => $file,
        ])
        ->assertSessionHasNoErrors();

    $att = Attendance::where('employee_id', $this->emp->id)->firstOrFail();
    expect($att->clock_in_photo_path)->not->toBeNull();
    Storage::disk('local')->assertExists($att->clock_in_photo_path);

    // Owner and HR can access photo
    $this->actingAs($this->user)
        ->get(route('attendance.photo', [$att->id, 'clock-in']))
        ->assertOk();

    $this->actingAs($this->hrUser)
        ->get(route('attendance.photo', [$att->id, 'clock-in']))
        ->assertOk();

    // Unrelated employee is forbidden (anti-IDOR)
    $this->actingAs($this->otherUser)
        ->get(route('attendance.photo', [$att->id, 'clock-in']))
        ->assertForbidden();
});

test('non image selfie upload is rejected on clock in', function () {
    $badFile = UploadedFile::fake()->create('script.php', 100, 'application/x-php');

    $this->actingAs($this->user)
        ->post(route('attendance.clock-in'), [
            'latitude' => -6.2088,
            'longitude' => 106.8456,
            'photo' => $badFile,
        ])
        ->assertSessionHasErrors('photo');
});
