<?php

declare(strict_types=1);

namespace Tests\Feature\Checklist;

use App\Domain\Checklist\Enums\ChecklistStatus;
use App\Domain\Checklist\Enums\ChecklistType;
use App\Domain\Checklist\Enums\TaskStatus;
use App\Domain\Checklist\Models\EmployeeChecklist;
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
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ChecklistTest extends TestCase
{
    use RefreshDatabase;

    protected Company $company;

    protected Branch $branch;

    protected Department $department;

    protected Position $position;

    protected Employee $hrEmployee;

    protected User $hrUser;

    protected Employee $staffEmployee;

    protected User $staffUser;

    protected Employee $otherEmployee;

    protected User $otherUser;

    protected function setUp(): void
    {
        parent::setUp();

        $hrRole = Role::findOrCreate('hr_admin', 'web');
        $employeeRole = Role::findOrCreate('employee', 'web');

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

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-HR-001',
            'full_name' => 'HR Administrator',
            'gender' => Gender::FEMALE,
            'birth_date' => '1990-01-01',
            'national_id' => '3171010101900001',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2020-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->hrUser = User::factory()->create([
            'name' => 'HR Administrator',
            'email' => 'hr@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole($hrRole);

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'manager_id' => $this->hrEmployee->id,
            'employee_number' => 'EMP-STAFF-002',
            'full_name' => 'Bambang Santoso',
            'gender' => Gender::MALE,
            'birth_date' => '1995-05-05',
            'national_id' => '3171010505950002',
            'employment_status' => EmploymentStatus::PERMANENT,
            'join_date' => '2022-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->staffUser = User::factory()->create([
            'name' => 'Bambang Santoso',
            'email' => 'bambang@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole($employeeRole);

        $this->otherEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-OTH-003',
            'full_name' => 'Dewi Lestari',
            'gender' => Gender::FEMALE,
            'birth_date' => '1996-06-06',
            'national_id' => '3171010606960003',
            'employment_status' => EmploymentStatus::CONTRACT,
            'join_date' => '2023-01-01',
            'status' => EmployeeStatus::ACTIVE,
        ]);

        $this->otherUser = User::factory()->create([
            'name' => 'Dewi Lestari',
            'email' => 'dewi@peoplehub.test',
            'employee_id' => $this->otherEmployee->id,
        ]);
        $this->otherUser->assignRole($employeeRole);
    }

    public function test_hr_admin_can_initiate_onboarding_checklist_and_duplicate_templates(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('checklists.store'), [
                'employee_id' => $this->staffEmployee->id,
                'type' => ChecklistType::ONBOARDING->value,
                'target_completion_date' => CarbonImmutable::now()->addDays(14)->toDateString(),
                'notes' => 'Harap koordinasikan dengan tim IT dan Finance.',
            ]);

        $checklist = EmployeeChecklist::first();
        $this->assertNotNull($checklist);
        $response->assertRedirect(route('checklists.show', $checklist->uuid));

        $this->assertEquals($this->staffEmployee->id, $checklist->employee_id);
        $this->assertEquals(ChecklistType::ONBOARDING, $checklist->type);
        $this->assertEquals(ChecklistStatus::IN_PROGRESS, $checklist->status);
        $this->assertGreaterThan(0, $checklist->tasks()->count());
        $this->assertEquals(0, $checklist->completion_percentage);
    }

    public function test_cannot_initiate_duplicate_active_checklist_of_same_type(): void
    {
        $this->actingAs($this->hrUser)
            ->post(route('checklists.store'), [
                'employee_id' => $this->staffEmployee->id,
                'type' => ChecklistType::ONBOARDING->value,
            ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('checklists.store'), [
                'employee_id' => $this->staffEmployee->id,
                'type' => ChecklistType::ONBOARDING->value,
            ]);

        $response->assertSessionHasErrors('type');
        $this->assertEquals(1, EmployeeChecklist::where('employee_id', $this->staffEmployee->id)->count());
    }

    public function test_can_update_task_status_to_completed(): void
    {
        $this->actingAs($this->hrUser)
            ->post(route('checklists.store'), [
                'employee_id' => $this->staffEmployee->id,
                'type' => ChecklistType::ONBOARDING->value,
            ]);

        $checklist = EmployeeChecklist::first();
        $task = $checklist->tasks()->first();

        $response = $this->actingAs($this->hrUser)
            ->post(route('checklists.tasks.update', $task->uuid), [
                'status' => TaskStatus::COMPLETED->value,
                'notes' => 'Email dan laptop sudah diserahkan.',
            ]);

        $response->assertRedirect();
        $task->refresh();
        $this->assertEquals(TaskStatus::COMPLETED, $task->status);
        $this->assertEquals($this->hrUser->id, $task->completed_by);
        $this->assertNotNull($task->completed_at);
        $this->assertEquals('Email dan laptop sudah diserahkan.', $task->notes);
    }

    public function test_checklist_automatically_completes_when_all_tasks_are_done(): void
    {
        $this->actingAs($this->hrUser)
            ->post(route('checklists.store'), [
                'employee_id' => $this->staffEmployee->id,
                'type' => ChecklistType::ONBOARDING->value,
            ]);

        $checklist = EmployeeChecklist::first();

        foreach ($checklist->tasks as $t) {
            $this->actingAs($this->hrUser)
                ->post(route('checklists.tasks.update', $t->uuid), [
                    'status' => TaskStatus::COMPLETED->value,
                ]);
        }

        $checklist->refresh();
        $this->assertEquals(ChecklistStatus::COMPLETED, $checklist->status);
        $this->assertEquals(100, $checklist->completion_percentage);
        $this->assertNotNull($checklist->completed_at);
    }

    public function test_can_initiate_offboarding_checklist_for_resigning_employee(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('checklists.store'), [
                'employee_id' => $this->staffEmployee->id,
                'type' => ChecklistType::OFFBOARDING->value,
                'target_completion_date' => CarbonImmutable::now()->addDays(7)->toDateString(),
            ]);

        $checklist = EmployeeChecklist::where('type', ChecklistType::OFFBOARDING)->first();
        $this->assertNotNull($checklist);
        $response->assertRedirect(route('checklists.show', $checklist->uuid));

        $this->assertDatabaseHas('employee_checklist_tasks', [
            'employee_checklist_id' => $checklist->id,
            'title' => 'Pengembalian Laptop, ID Card, & Aset Kantor',
        ]);
    }

    public function test_unauthorized_user_cannot_view_or_update_other_employee_checklist(): void
    {
        $this->actingAs($this->hrUser)
            ->post(route('checklists.store'), [
                'employee_id' => $this->staffEmployee->id,
                'type' => ChecklistType::ONBOARDING->value,
            ]);

        $checklist = EmployeeChecklist::first();
        $task = $checklist->tasks()->first();

        $response = $this->actingAs($this->otherUser)
            ->get(route('checklists.show', $checklist->uuid));

        $response->assertForbidden();

        $updateResponse = $this->actingAs($this->otherUser)
            ->post(route('checklists.tasks.update', $task->uuid), [
                'status' => TaskStatus::COMPLETED->value,
            ]);

        $updateResponse->assertForbidden();
    }
}
