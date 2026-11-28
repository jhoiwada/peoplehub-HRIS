<?php

declare(strict_types=1);

namespace Tests\Feature\Audit;

use App\Domain\Audit\Actions\RecordAuditAction;
use App\Domain\Audit\Models\AuditActivity;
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
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AuditTrailTest extends TestCase
{
    use RefreshDatabase;

    protected User $hrUser;

    protected User $regularUser;

    protected Employee $employee;

    protected function setUp(): void
    {
        parent::setUp();

        Role::findOrCreate('super_admin', 'web');
        Role::findOrCreate('hr_admin', 'web');
        Role::findOrCreate('employee', 'web');

        $company = Company::create([
            'name' => 'PT PeopleHub Solusi',
            'slug' => 'peoplehub',
            'email' => 'admin@peoplehub.local',
            'is_active' => true,
        ]);

        $branch = Branch::create([
            'company_id' => $company->id,
            'name' => 'Kantor Pusat Jakarta',
            'code' => 'HQ-JKT',
            'is_active' => true,
        ]);

        $department = Department::create([
            'company_id' => $company->id,
            'name' => 'Human Resources',
            'code' => 'HR',
            'is_active' => true,
        ]);

        $position = Position::create([
            'company_id' => $company->id,
            'department_id' => $department->id,
            'code' => 'HR-SPEC',
            'name' => 'HR Specialist',
            'is_active' => true,
        ]);

        $hrEmp = Employee::create([
            'company_id' => $company->id,
            'branch_id' => $branch->id,
            'department_id' => $department->id,
            'position_id' => $position->id,
            'employee_number' => 'EMP-HR-001',
            'national_id' => '3171010101010001',
            'full_name' => 'Siti HR',
            'gender' => Gender::FEMALE,
            'birth_date' => '1992-05-10',
            'status' => EmployeeStatus::ACTIVE,
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2024-01-01',
            'basic_salary' => 8000000,
        ]);

        $this->hrUser = User::factory()->create([
            'employee_id' => $hrEmp->id,
            'name' => 'Siti HR',
            'email' => 'siti.hr@peoplehub.local',
        ]);
        $this->hrUser->assignRole('hr_admin');

        $regularEmp = Employee::create([
            'company_id' => $company->id,
            'branch_id' => $branch->id,
            'department_id' => $department->id,
            'position_id' => $position->id,
            'employee_number' => 'EMP-REG-002',
            'national_id' => '3171010101010002',
            'full_name' => 'Budi Staf',
            'gender' => Gender::MALE,
            'birth_date' => '1995-08-15',
            'status' => EmployeeStatus::ACTIVE,
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2024-03-01',
            'basic_salary' => 6000000,
        ]);

        $this->regularUser = User::factory()->create([
            'employee_id' => $regularEmp->id,
            'name' => 'Budi Staf',
            'email' => 'budi.staf@peoplehub.local',
        ]);
        $this->regularUser->assignRole('employee');
        $this->employee = $regularEmp;
    }

    public function test_login_event_records_audit_activity(): void
    {
        event(new Login('web', $this->hrUser, false));

        $log = AuditActivity::where('event', 'login')->first();

        $this->assertNotNull($log);
        $this->assertEquals('auth', $log->log_name);
        $this->assertEquals('info', $log->getSeverity());
        $this->assertEquals($this->hrUser->id, $log->causer_id);
        $this->assertStringContainsString('berhasil masuk', $log->description);
    }

    public function test_logout_event_records_audit_activity(): void
    {
        event(new Logout('web', $this->hrUser));

        $log = AuditActivity::where('event', 'logout')->first();

        $this->assertNotNull($log);
        $this->assertEquals('auth', $log->log_name);
        $this->assertEquals('info', $log->getSeverity());
        $this->assertEquals($this->hrUser->id, $log->causer_id);
        $this->assertStringContainsString('keluar dari sistem', $log->description);
    }

    public function test_failed_login_records_warning_severity_audit_activity(): void
    {
        event(new Failed('web', null, ['email' => 'hacker@attacker.local', 'password' => 'secret123']));

        $log = AuditActivity::where('event', 'failed_login')->first();

        $this->assertNotNull($log);
        $this->assertEquals('auth', $log->log_name);
        $this->assertEquals('warning', $log->getSeverity());
        $this->assertNull($log->causer_id);
        $this->assertStringContainsString('hacker@attacker.local', $log->description);
    }

    public function test_record_audit_action_sanitizes_sensitive_passwords(): void
    {
        $action = app(RecordAuditAction::class);

        $activity = $action->execute(
            logName: 'employee',
            description: 'Memperbarui data akun karyawan',
            event: 'updated',
            subject: $this->employee,
            causer: $this->hrUser,
            properties: [
                'old' => [
                    'name' => 'Budi Lama',
                    'password' => 'OldPassword123',
                    'remember_token' => 'old_secret_token',
                ],
                'attributes' => [
                    'name' => 'Budi Baru',
                    'password' => 'NewPassword456',
                    'remember_token' => 'new_secret_token',
                ],
            ],
            severity: 'critical'
        );

        $this->assertEquals('critical', $activity->getSeverity());
        $this->assertEquals('********', $activity->properties['old']['password']);
        $this->assertEquals('********', $activity->properties['attributes']['password']);
        $this->assertEquals('********', $activity->properties['old']['remember_token']);
        $this->assertEquals('********', $activity->properties['attributes']['remember_token']);
        $this->assertEquals('Budi Lama', $activity->properties['old']['name']);
        $this->assertEquals('Budi Baru', $activity->properties['attributes']['name']);

        $diff = $activity->getDiff();
        $this->assertArrayHasKey('name', $diff);
        $this->assertEquals('Budi Lama', $diff['name']['old']);
        $this->assertEquals('Budi Baru', $diff['name']['new']);
        // Password key should be excluded from clean diff
        $this->assertArrayNotHasKey('password', $diff);
    }

    public function test_regular_employee_cannot_access_audit_logs(): void
    {
        $response = $this->actingAs($this->regularUser)->get(route('audit.index'));

        $response->assertStatus(403);
    }

    public function test_hr_admin_can_view_audit_logs_index(): void
    {
        // Seed an activity
        app(RecordAuditAction::class)->execute(
            logName: 'employee',
            description: 'Melihat data profil karyawan',
            event: 'view',
            subject: $this->employee,
            causer: $this->hrUser
        );

        $response = $this->actingAs($this->hrUser)->get(route('audit.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Audit/Index')
            ->has('logs.data')
            ->has('metrics')
            ->has('options')
        );
    }

    public function test_hr_admin_can_filter_audit_logs(): void
    {
        $action = app(RecordAuditAction::class);
        $action->execute(
            logName: 'payroll',
            description: 'Proses kalkulasi payroll bulanan',
            event: 'calculated',
            causer: $this->hrUser,
            severity: 'info'
        );
        $action->execute(
            logName: 'discipline',
            description: 'Penerbitan surat peringatan SP-1',
            event: 'created',
            causer: $this->hrUser,
            severity: 'critical'
        );

        $response = $this->actingAs($this->hrUser)->get(route('audit.index', [
            'log_name' => 'discipline',
            'severity' => 'critical',
        ]));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Audit/Index')
            ->where('logs.total', 1)
            ->where('logs.data.0.log_name', 'discipline')
        );
    }

    public function test_hr_admin_can_inspect_audit_log_detail_via_json(): void
    {
        $action = app(RecordAuditAction::class);
        $activity = $action->execute(
            logName: 'employee',
            description: 'Penyesuaian gaji pokok karyawan',
            event: 'updated',
            subject: $this->employee,
            causer: $this->hrUser,
            properties: [
                'old' => ['basic_salary' => 6000000],
                'attributes' => ['basic_salary' => 7500000],
            ],
            severity: 'warning'
        );

        $response = $this->actingAs($this->hrUser)->get(route('audit.show', $activity->id));

        $response->assertStatus(200);
        $response->assertJson([
            'id' => $activity->id,
            'log_name' => 'employee',
            'event' => 'updated',
            'severity' => 'warning',
            'diff' => [
                'basic_salary' => [
                    'old' => 6000000,
                    'new' => 7500000,
                ],
            ],
        ]);
    }

    public function test_super_admin_can_view_audit_logs(): void
    {
        $superAdmin = User::factory()->create([
            'name' => 'Super Admin',
            'email' => 'superadmin@peoplehub.local',
        ]);
        $superAdmin->assignRole('super_admin');

        $response = $this->actingAs($superAdmin)->get(route('audit.index'));

        $response->assertStatus(200);
    }

    public function test_audit_logs_can_be_filtered_by_search_keyword_and_date_range(): void
    {
        $action = app(RecordAuditAction::class);
        $action->execute(
            logName: 'employee',
            description: 'Perubahan nomor rekening Bank BCA',
            event: 'updated',
            causer: $this->hrUser,
            properties: ['ip' => '192.168.1.100']
        );
        $action->execute(
            logName: 'system',
            description: 'Backup basis data mingguan otomatis',
            event: 'backup',
            causer: null,
            properties: ['ip' => '10.0.0.1']
        );

        $response = $this->actingAs($this->hrUser)->get(route('audit.index', [
            'search' => 'BCA',
            'start_date' => today()->format('Y-m-d'),
            'end_date' => today()->format('Y-m-d'),
        ]));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->where('logs.total', 1)
            ->where('logs.data.0.description', 'Perubahan nomor rekening Bank BCA')
        );
    }

    public function test_hr_admin_can_export_audit_logs_as_csv(): void
    {
        app(RecordAuditAction::class)->execute(
            logName: 'employee',
            description: 'Ekspor log audit pengujian',
            event: 'exported',
            causer: $this->hrUser
        );

        $response = $this->actingAs($this->hrUser)->get(route('audit.export'));

        $response->assertStatus(200);
        $this->assertStringContainsString('text/csv', $response->headers->get('Content-Type') ?? '');
        $this->assertStringContainsString('attachment; filename="audit_logs_', $response->headers->get('Content-Disposition') ?? '');
    }
}
