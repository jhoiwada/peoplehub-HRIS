<?php

declare(strict_types=1);

namespace Tests\Feature\Asset;

use App\Domain\Asset\Enums\AssetCategory;
use App\Domain\Asset\Enums\AssetCondition;
use App\Domain\Asset\Enums\AssetStatus;
use App\Domain\Asset\Models\CompanyAsset;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CompanyAssetTest extends TestCase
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

        Role::findOrCreate('hr_admin', 'web');
        Role::findOrCreate('employee', 'web');

        $this->company = Company::create([
            'name' => 'PT PeopleHub Test',
            'legal_name' => 'PT PeopleHub Test Indonesia',
            'address' => 'Gedung Bursa Efek Indonesia Tower 2, Jakarta',
            'phone' => '+62 21 515 0000',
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
            'code' => 'TECH',
            'name' => 'Engineering',
            'is_active' => true,
        ]);

        $this->position = Position::create([
            'company_id' => $this->company->id,
            'department_id' => $this->department->id,
            'code' => 'DEV-01',
            'name' => 'Senior Developer',
            'is_active' => true,
        ]);

        $this->hrEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-HR-001',
            'full_name' => 'Siti HR Manager',
            'gender' => Gender::FEMALE,
            'birth_date' => '1990-05-15',
            'national_id' => '3171015505900001',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2021-01-10',
        ]);

        $this->hrUser = User::factory()->create([
            'name' => 'Siti HR Manager',
            'email' => 'siti.hr@peoplehub.test',
            'employee_id' => $this->hrEmployee->id,
        ]);
        $this->hrUser->assignRole('hr_admin');

        $this->staffEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-DEV-001',
            'full_name' => 'Budi Developer',
            'gender' => Gender::MALE,
            'birth_date' => '1995-08-20',
            'national_id' => '3171012008950002',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2022-03-01',
        ]);

        $this->staffUser = User::factory()->create([
            'name' => 'Budi Developer',
            'email' => 'budi.dev@peoplehub.test',
            'employee_id' => $this->staffEmployee->id,
        ]);
        $this->staffUser->assignRole('employee');

        $this->otherEmployee = Employee::create([
            'company_id' => $this->company->id,
            'branch_id' => $this->branch->id,
            'department_id' => $this->department->id,
            'position_id' => $this->position->id,
            'employee_number' => 'EMP-DEV-002',
            'full_name' => 'Dewi Designer',
            'gender' => Gender::FEMALE,
            'birth_date' => '1996-11-12',
            'national_id' => '3171011211960003',
            'employment_status' => EmploymentStatus::PERMANENT,
            'status' => EmployeeStatus::ACTIVE,
            'join_date' => '2022-06-01',
        ]);

        $this->otherUser = User::factory()->create([
            'name' => 'Dewi Designer',
            'email' => 'dewi.design@peoplehub.test',
            'employee_id' => $this->otherEmployee->id,
        ]);
        $this->otherUser->assignRole('employee');
    }

    public function test_employee_can_view_assets_index_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('assets.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Asset/Index')
            ->has('myAssets')
            ->where('canManage', false)
        );
    }

    public function test_hr_admin_can_view_create_asset_page(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->get(route('assets.create'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Asset/Create')
            ->has('categories')
            ->has('conditions')
        );
    }

    public function test_regular_employee_cannot_view_create_asset_page(): void
    {
        $response = $this->actingAs($this->staffUser)
            ->get(route('assets.create'));

        $response->assertStatus(403);
    }

    public function test_hr_admin_can_create_new_asset_with_auto_generated_code(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('assets.store'), [
                'name' => 'MacBook Pro 14 M3',
                'category' => 'laptop',
                'brand' => 'Apple',
                'model' => 'MacBook Pro 14',
                'serial_number' => 'MBP-2026-X11',
                'purchase_date' => '2026-01-15',
                'purchase_cost' => 32000000,
                'condition' => 'new',
                'notes' => 'Unit laptop kerja divisi engineering',
            ]);

        $response->assertRedirect(route('assets.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('company_assets', [
            'company_id' => $this->company->id,
            'name' => 'MacBook Pro 14 M3',
            'category' => AssetCategory::LAPTOP->value,
            'asset_code' => 'AST-LAP-001',
            'brand' => 'Apple',
            'status' => AssetStatus::AVAILABLE->value,
            'condition' => AssetCondition::NEW->value,
        ]);
    }

    public function test_create_asset_validation_errors(): void
    {
        $response = $this->actingAs($this->hrUser)
            ->post(route('assets.store'), [
                'name' => '',
                'category' => 'invalid_category',
                'condition' => 'broken_string',
            ]);

        $response->assertSessionHasErrors(['name', 'category', 'condition']);
    }

    public function test_hr_admin_can_assign_available_asset_to_employee(): void
    {
        $asset = CompanyAsset::create([
            'company_id' => $this->company->id,
            'asset_code' => 'AST-LAP-002',
            'name' => 'Dell XPS 15',
            'category' => AssetCategory::LAPTOP,
            'status' => AssetStatus::AVAILABLE,
            'condition' => AssetCondition::GOOD,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('assets.assign', $asset), [
                'employee_id' => $this->staffEmployee->id,
                'assigned_date' => '2026-11-20',
                'assignment_notes' => 'Serah terima laptop dev untuk Budi',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $asset->refresh();
        $this->assertEquals(AssetStatus::ASSIGNED, $asset->status);
        $this->assertEquals($this->staffEmployee->id, $asset->current_employee_id);
        $this->assertEquals('2026-11-20', $asset->assigned_date->toDateString());

        $latestAssignment = $asset->assignments()->latest('id')->first();
        $this->assertNotNull($latestAssignment);
        $this->assertEquals($this->staffEmployee->id, $latestAssignment->employee_id);
        $this->assertEquals($this->hrUser->id, $latestAssignment->assigned_by);
        $this->assertEquals('2026-11-20', $latestAssignment->assigned_date->toDateString());
        $this->assertEquals('good', $latestAssignment->initial_condition);
        $this->assertEquals('Serah terima laptop dev untuk Budi', $latestAssignment->assignment_notes);
        $this->assertNull($latestAssignment->returned_date);
    }

    public function test_assign_fails_if_asset_is_not_available(): void
    {
        $asset = CompanyAsset::create([
            'company_id' => $this->company->id,
            'asset_code' => 'AST-LAP-003',
            'name' => 'ThinkPad T14',
            'category' => AssetCategory::LAPTOP,
            'status' => AssetStatus::ASSIGNED,
            'condition' => AssetCondition::GOOD,
            'current_employee_id' => $this->otherEmployee->id,
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('assets.assign', $asset), [
                'employee_id' => $this->staffEmployee->id,
                'assigned_date' => '2026-11-22',
            ]);

        $response->assertSessionHasErrors(['status']);
    }

    public function test_employee_can_view_own_assigned_asset_detail(): void
    {
        $asset = CompanyAsset::create([
            'company_id' => $this->company->id,
            'asset_code' => 'AST-LAP-004',
            'name' => 'MacBook Air M2',
            'category' => AssetCategory::LAPTOP,
            'status' => AssetStatus::ASSIGNED,
            'condition' => AssetCondition::GOOD,
            'current_employee_id' => $this->staffEmployee->id,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->get(route('assets.show', $asset));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Asset/Show')
            ->where('asset.asset_code', 'AST-LAP-004')
            ->where('isOwner', true)
            ->where('canManage', false)
        );
    }

    public function test_employee_cannot_view_other_employee_assigned_asset(): void
    {
        $asset = CompanyAsset::create([
            'company_id' => $this->company->id,
            'asset_code' => 'AST-LAP-005',
            'name' => 'MacBook Air M2',
            'category' => AssetCategory::LAPTOP,
            'status' => AssetStatus::ASSIGNED,
            'condition' => AssetCondition::GOOD,
            'current_employee_id' => $this->otherEmployee->id,
        ]);

        $response = $this->actingAs($this->staffUser)
            ->get(route('assets.show', $asset));

        $response->assertStatus(403);
    }

    public function test_hr_admin_can_process_asset_return_and_set_maintenance_if_damaged(): void
    {
        $asset = CompanyAsset::create([
            'company_id' => $this->company->id,
            'asset_code' => 'AST-PHN-001',
            'name' => 'iPhone 15 Pro Tester',
            'category' => AssetCategory::PHONE,
            'status' => AssetStatus::ASSIGNED,
            'condition' => AssetCondition::GOOD,
            'current_employee_id' => $this->staffEmployee->id,
            'assigned_date' => '2026-10-01',
        ]);

        $asset->assignments()->create([
            'employee_id' => $this->staffEmployee->id,
            'assigned_by' => $this->hrUser->id,
            'assigned_date' => '2026-10-01',
            'initial_condition' => 'good',
        ]);

        $response = $this->actingAs($this->hrUser)
            ->post(route('assets.return', $asset), [
                'return_condition' => 'damaged',
                'returned_date' => '2026-11-23',
                'return_notes' => 'Layar retak di bagian sudut atas',
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $asset->refresh();
        $this->assertEquals(AssetStatus::MAINTENANCE, $asset->status);
        $this->assertEquals(AssetCondition::DAMAGED, $asset->condition);
        $this->assertNull($asset->current_employee_id);
        $this->assertNull($asset->assigned_date);

        $latestAssignment = $asset->assignments()->latest('id')->first();
        $this->assertNotNull($latestAssignment);
        $this->assertEquals($this->staffEmployee->id, $latestAssignment->employee_id);
        $this->assertEquals('damaged', $latestAssignment->return_condition);
        $this->assertEquals('2026-11-23', $latestAssignment->returned_date->toDateString());
        $this->assertEquals('Layar retak di bagian sudut atas', $latestAssignment->return_notes);
    }
}
