<?php

declare(strict_types=1);

namespace Tests\Feature\Announcement;

use App\Domain\Announcement\Enums\AnnouncementCategory;
use App\Domain\Announcement\Models\Announcement;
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

class AnnouncementTest extends TestCase
{
    use RefreshDatabase;

    protected User $adminUser;

    protected User $employeeUser;

    protected Company $company;

    protected Branch $branchJakarta;

    protected Branch $branchSurabaya;

    protected Department $department;

    protected Employee $employee;

    protected function setUp(): void
    {
        parent::setUp();

        // 1. Roles & Permissions
        Permission::findOrCreate('announcement.view', 'web');
        Permission::findOrCreate('announcement.manage', 'web');

        $superRole = Role::findOrCreate('super_admin', 'web');
        $hrRole = Role::findOrCreate('hr_admin', 'web');
        $hrRole->givePermissionTo(['announcement.view', 'announcement.manage']);

        $empRole = Role::findOrCreate('employee', 'web');
        $empRole->givePermissionTo('announcement.view');

        // 2. Company & Organization
        $this->company = Company::create([
            'name' => 'PT Test PeopleHub',
            'legal_name' => 'PT Test PeopleHub Indonesia',
            'is_active' => true,
        ]);

        $this->branchJakarta = Branch::create([
            'company_id' => $this->company->id,
            'code' => 'JKT-01',
            'name' => 'Jakarta Central',
            'is_active' => true,
        ]);

        $this->branchSurabaya = Branch::create([
            'company_id' => $this->company->id,
            'code' => 'SUB-01',
            'name' => 'Surabaya Hub',
            'is_active' => true,
        ]);

        $this->department = Department::create([
            'company_id' => $this->company->id,
            'code' => 'TECH',
            'name' => 'Technology',
            'is_active' => true,
        ]);

        $position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'POS-DEV',
            'name' => 'Senior Developer',
            'is_active' => true,
        ]);

        // 3. Admin User
        $this->adminUser = User::factory()->create([
            'name' => 'Admin HR',
            'email' => 'admin@test.com',
        ]);
        $this->adminUser->assignRole('hr_admin');

        // 4. Employee User (Jakarta branch)
        $this->employee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branchJakarta->id,
            'department_id' => $this->department->id,
            'position_id' => $position->id,
            'employee_number' => 'EMP-001',
            'full_name' => 'Rian Hidayat',
            'email_work' => 'rian@test.com',
            'phone' => '08123456789',
            'gender' => Gender::MALE,
            'birth_place' => 'Jakarta',
            'birth_date' => '1995-01-01',
            'religion' => 'Islam',
            'marital_status' => 'single',
            'national_id' => '3171011505800001',
            'address_ktp' => 'Jakarta',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2022-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->employeeUser = User::factory()->create([
            'name' => 'Rian Hidayat',
            'email' => 'rian@test.com',
            'employee_id' => $this->employee->id,
        ]);
        $this->employeeUser->assignRole('employee');
    }

    public function test_announcements_index_can_be_rendered(): void
    {
        Announcement::create([
            'company_id' => $this->company->id,
            'title' => 'Pengumuman Penting',
            'content' => 'Isi pengumuman penting...',
            'category' => AnnouncementCategory::POLICY,
            'is_pinned' => true,
            'published_at' => CarbonImmutable::now()->subHour(),
            'created_by' => $this->adminUser->id,
        ]);

        $response = $this->actingAs($this->employeeUser)
            ->get(route('announcements.index'));

        $response->assertOk();
    }

    public function test_employees_only_see_relevant_announcements(): void
    {
        // Global announcement
        Announcement::create([
            'company_id' => $this->company->id,
            'title' => 'Global Announcement',
            'content' => 'Global content',
            'category' => AnnouncementCategory::GENERAL,
            'created_by' => $this->adminUser->id,
        ]);

        // Jakarta specific
        Announcement::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branchJakarta->id,
            'title' => 'Jakarta Only',
            'content' => 'Jakarta content',
            'category' => AnnouncementCategory::EVENT,
            'created_by' => $this->adminUser->id,
        ]);

        // Surabaya specific (employee is Jakarta, so shouldn't see this)
        $subAnnouncement = Announcement::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branchSurabaya->id,
            'title' => 'Surabaya Only',
            'content' => 'Surabaya content',
            'category' => AnnouncementCategory::EVENT,
            'created_by' => $this->adminUser->id,
        ]);

        $response = $this->actingAs($this->employeeUser)
            ->get(route('announcements.show', $subAnnouncement->uuid));

        $response->assertNotFound();
    }

    public function test_hr_admin_can_create_announcement(): void
    {
        $response = $this->actingAs($this->adminUser)
            ->post(route('announcements.store'), [
                'title' => 'Townhall Perusahaan',
                'content' => 'Seluruh staf wajib hadir secara online.',
                'category' => AnnouncementCategory::EVENT->value,
                'is_pinned' => true,
                'branch_id' => $this->branchJakarta->id,
            ]);

        $response->assertRedirect(route('announcements.index'));
        $this->assertDatabaseHas('announcements', [
            'title' => 'Townhall Perusahaan',
            'category' => 'event',
            'is_pinned' => true,
        ]);
    }

    public function test_hr_admin_can_update_announcement(): void
    {
        $announcement = Announcement::create([
            'company_id' => $this->company->id,
            'title' => 'Judul Lama',
            'content' => 'Konten lama',
            'category' => AnnouncementCategory::GENERAL,
            'created_by' => $this->adminUser->id,
        ]);

        $response = $this->actingAs($this->adminUser)
            ->put(route('announcements.update', $announcement->uuid), [
                'title' => 'Judul Baru Diperbarui',
                'content' => 'Konten baru diperbarui',
                'category' => AnnouncementCategory::URGENT->value,
                'is_pinned' => true,
            ]);

        $response->assertRedirect(route('announcements.show', $announcement->uuid));
        $this->assertDatabaseHas('announcements', [
            'id' => $announcement->id,
            'title' => 'Judul Baru Diperbarui',
            'category' => 'urgent',
        ]);
    }

    public function test_hr_admin_can_delete_announcement(): void
    {
        $announcement = Announcement::create([
            'company_id' => $this->company->id,
            'title' => 'Akan Dihapus',
            'content' => 'Konten',
            'category' => AnnouncementCategory::GENERAL,
            'created_by' => $this->adminUser->id,
        ]);

        $response = $this->actingAs($this->adminUser)
            ->delete(route('announcements.destroy', $announcement->uuid));

        $response->assertRedirect(route('announcements.index'));
        $this->assertSoftDeleted('announcements', [
            'id' => $announcement->id,
        ]);
    }

    public function test_viewing_announcement_records_read_status(): void
    {
        $announcement = Announcement::create([
            'company_id' => $this->company->id,
            'title' => 'Wajib Baca',
            'content' => 'Konten instruksi',
            'category' => AnnouncementCategory::GENERAL,
            'created_by' => $this->adminUser->id,
        ]);

        $this->actingAs($this->employeeUser)
            ->get(route('announcements.show', $announcement->uuid));

        $this->assertDatabaseHas('announcement_reads', [
            'announcement_id' => $announcement->id,
            'user_id' => $this->employeeUser->id,
        ]);
    }

    public function test_dashboard_displays_announcements(): void
    {
        Announcement::create([
            'company_id' => $this->company->id,
            'title' => 'Dashboard Notice',
            'content' => 'Notice on dashboard',
            'category' => AnnouncementCategory::POLICY,
            'is_pinned' => true,
            'published_at' => CarbonImmutable::now()->subMinute(),
            'created_by' => $this->adminUser->id,
        ]);

        $response = $this->actingAs($this->employeeUser)
            ->get(route('dashboard'));

        $response->assertOk();
    }
}
