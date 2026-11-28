<?php

declare(strict_types=1);

namespace Tests\Feature\Calendar;

use App\Domain\Calendar\Enums\EventCategory;
use App\Domain\Calendar\Enums\HolidayType;
use App\Domain\Calendar\Models\CompanyEvent;
use App\Domain\Calendar\Models\CompanyHoliday;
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
use App\Domain\Organization\Models\Position;
use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Enums\TrainingType;
use App\Domain\Training\Models\EmployeeTraining;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CompanyCalendarTest extends TestCase
{
    use RefreshDatabase;

    protected Company $company;

    protected Branch $branch;

    protected Department $department;

    protected Position $position;

    protected User $hrUser;

    protected Employee $hrEmployee;

    protected User $regularUser;

    protected Employee $regularEmployee;

    protected function setUp(): void
    {
        parent::setUp();

        Role::findOrCreate('super_admin', 'web');
        Role::findOrCreate('hr_admin', 'web');
        Role::findOrCreate('employee', 'web');

        $this->company = Company::create([
            'name' => 'PT PeopleHub Solusi',
            'slug' => 'peoplehub',
            'email' => 'admin@peoplehub.local',
            'is_active' => true,
        ]);

        $this->branch = Branch::create([
            'company_id' => $this->company->id,
            'name' => 'Kantor Pusat Jakarta',
            'code' => 'HQ-JKT',
            'is_active' => true,
        ]);

        $this->department = Department::create([
            'company_id' => $this->company->id,
            'name' => 'Human Resources',
            'code' => 'HR',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'HR-SPEC',
            'name' => 'HR Specialist',
            'is_active' => true,
        ]);

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-HR-001',
            'national_id' => '3171010101010001',
            'full_name' => 'Dewi Lestari',
            'gender' => Gender::FEMALE,
            'birth_date' => '1992-08-17',
            'status' => EmployeeStatus::ACTIVE,
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2024-01-01',
            'basic_salary' => 8500000,
        ]);

        $this->hrUser = User::factory()->create([
            'employee_id' => $this->hrEmployee->id,
            'name' => 'Dewi Lestari',
            'email' => 'dewi.hr@peoplehub.local',
        ]);
        $this->hrUser->assignRole('hr_admin');

        $this->regularEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-REG-002',
            'national_id' => '3171010101010002',
            'full_name' => 'Budi Santoso',
            'gender' => Gender::MALE,
            'birth_date' => '1995-03-25',
            'status' => EmployeeStatus::ACTIVE,
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2024-03-01',
            'basic_salary' => 6000000,
        ]);

        $this->regularUser = User::factory()->create([
            'employee_id' => $this->regularEmployee->id,
            'name' => 'Budi Santoso',
            'email' => 'budi.santoso@peoplehub.local',
        ]);
        $this->regularUser->assignRole('employee');
    }

    public function test_user_can_view_calendar_index_page(): void
    {
        $response = $this->actingAs($this->regularUser)->get(route('calendar.index', [
            'year' => 2026,
            'month' => 3,
        ]));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Calendar/Index')
            ->has('events')
            ->has('metrics')
            ->has('currentMonth')
            ->has('options.departments')
            ->has('options.event_categories')
            ->where('canManage', false)
        );
    }

    public function test_calendar_auto_seeds_indonesian_national_holidays(): void
    {
        $this->assertEquals(0, CompanyHoliday::whereBetween('holiday_date', ['2026-01-01', '2026-12-31'])->count());

        $response = $this->actingAs($this->regularUser)->get(route('calendar.index', [
            'year' => 2026,
            'month' => 3,
        ]));

        $response->assertStatus(200);

        $holidayCount = CompanyHoliday::whereBetween('holiday_date', ['2026-01-01', '2026-12-31'])->count();
        $this->assertGreaterThan(10, $holidayCount);

        // Check for specific holidays in March 2026
        $idulFitri = CompanyHoliday::whereDate('holiday_date', '2026-03-21')->first();
        $this->assertNotNull($idulFitri);
        $this->assertStringContainsString('Hari Raya Idul Fitri', $idulFitri->name);
    }

    public function test_calendar_feed_aggregates_approved_leaves(): void
    {
        $leaveType = LeaveType::create([
            'company_id' => $this->company->id,
            'code' => 'ANNUAL',
            'name' => 'Cuti Tahunan',
            'default_allowance' => 12,
            'is_paid' => true,
            'requires_attachment' => false,
        ]);

        LeaveRequest::create([
            'employee_id' => $this->regularEmployee->id,
            'leave_type_id' => $leaveType->id,
            'start_date' => '2026-03-10',
            'end_date' => '2026-03-12',
            'total_days' => 3,
            'reason' => 'Liburan keluarga',
            'status' => LeaveRequestStatus::APPROVED,
        ]);

        $response = $this->actingAs($this->regularUser)->get(route('calendar.index', [
            'year' => 2026,
            'month' => 3,
        ]));

        $response->assertStatus(200);
        $events = collect($response->original->getData()['page']['props']['events']);
        $this->assertTrue($events->contains(fn ($e) =>
            $e['category'] === 'leave' && str_contains($e['title'], 'Budi Santoso')
        ));
    }

    public function test_calendar_feed_aggregates_trainings(): void
    {
        EmployeeTraining::create([
            'company_id' => $this->company->id,
            'employee_id' => $this->regularEmployee->id,
            'title' => 'Sertifikasi Manajemen SDM',
            'training_type' => TrainingType::CERTIFICATION,
            'provider' => 'BNSP Indonesia',
            'location' => 'Hotel Grand Mercure Jakarta',
            'start_date' => '2026-03-15',
            'end_date' => '2026-03-17',
            'cost' => 3500000,
            'status' => TrainingStatus::APPROVED,
        ]);

        $response = $this->actingAs($this->regularUser)->get(route('calendar.index', [
            'year' => 2026,
            'month' => 3,
        ]));

        $response->assertStatus(200);
        $events = collect($response->original->getData()['page']['props']['events']);
        $this->assertTrue($events->contains(fn ($e) =>
            $e['category'] === 'training' && str_contains($e['title'], 'Sertifikasi Manajemen SDM')
        ));
    }

    public function test_calendar_feed_aggregates_employee_birthdays(): void
    {
        // Budi Santoso's birth date is 1995-03-25, so in March 2026 he celebrates his 31st birthday
        $response = $this->actingAs($this->regularUser)->get(route('calendar.index', [
            'year' => 2026,
            'month' => 3,
        ]));

        $response->assertStatus(200);
        $events = collect($response->original->getData()['page']['props']['events']);
        $this->assertTrue($events->contains(fn ($e) =>
            $e['category'] === 'birthday' && str_contains($e['title'], 'Budi Santoso') && str_contains($e['title'], '31 th')
        ));
    }

    public function test_calendar_can_be_filtered_by_category(): void
    {
        CompanyHoliday::create([
            'company_id' => $this->company->id,
            'name' => 'Hari Libur Uji Coba',
            'holiday_date' => '2026-03-05',
            'type' => HolidayType::NATIONAL_HOLIDAY,
        ]);

        $response = $this->actingAs($this->regularUser)->get(route('calendar.index', [
            'year' => 2026,
            'month' => 3,
            'categories' => 'national_holiday',
        ]));

        $response->assertStatus(200);
        $events = collect($response->original->getData()['page']['props']['events']);
        $this->assertTrue($events->every(fn ($e) => $e['category'] === 'national_holiday'));
    }

    public function test_hr_admin_can_create_company_event(): void
    {
        $response = $this->actingAs($this->hrUser)->post(route('calendar.events.store'), [
            'title' => 'All-Hands Townhall Q1 2026',
            'category' => 'meeting',
            'start_time' => '2026-03-27 10:00:00',
            'end_time' => '2026-03-27 12:00:00',
            'is_all_day' => false,
            'location' => 'Auditorium Lt. 3',
            'description' => 'Sosialisasi strategi korporat dan peluncuran produk.',
            'department_id' => $this->department->id,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('company_events', [
            'title' => 'All-Hands Townhall Q1 2026',
            'category' => 'meeting',
            'location' => 'Auditorium Lt. 3',
        ]);
    }

    public function test_regular_employee_cannot_create_company_event(): void
    {
        $response = $this->actingAs($this->regularUser)->post(route('calendar.events.store'), [
            'title' => 'Rapat Liar',
            'category' => 'meeting',
            'start_time' => '2026-03-27 10:00:00',
            'end_time' => '2026-03-27 12:00:00',
        ]);

        $response->assertStatus(403);
    }

    public function test_hr_admin_can_delete_company_event(): void
    {
        $event = CompanyEvent::create([
            'company_id' => $this->company->id,
            'title' => 'Event Yang Akan Dibatalkan',
            'category' => EventCategory::OUTING,
            'start_time' => CarbonImmutable::parse('2026-03-28 08:00:00'),
            'end_time' => CarbonImmutable::parse('2026-03-28 17:00:00'),
            'is_all_day' => true,
        ]);

        $response = $this->actingAs($this->hrUser)->delete(route('calendar.events.destroy', $event->uuid));

        $response->assertRedirect();
        $this->assertSoftDeleted('company_events', [
            'id' => $event->id,
        ]);
    }

    public function test_create_company_event_validation_errors(): void
    {
        $response = $this->actingAs($this->hrUser)->post(route('calendar.events.store'), [
            'title' => '',
            'category' => 'invalid_category',
            'start_time' => '2026-03-28 12:00:00',
            'end_time' => '2026-03-28 10:00:00', // end before start
        ]);

        $response->assertSessionHasErrors(['title', 'category', 'end_time']);
    }
}
