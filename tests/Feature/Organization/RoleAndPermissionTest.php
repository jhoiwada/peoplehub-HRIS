<?php

use App\Models\User;
use Database\Seeders\RoleAndPermissionSeeder;
use Spatie\Permission\Models\Role;

test('seeders create five canonical roles with correct permissions', function () {
    $this->seed(RoleAndPermissionSeeder::class);

    $roles = ['super_admin', 'hr_admin', 'payroll_officer', 'manager', 'employee'];
    foreach ($roles as $roleName) {
        expect(Role::where('name', $roleName)->exists())->toBeTrue();
    }

    $hr = Role::findByName('hr_admin');
    expect($hr->hasPermissionTo('employee.create'))->toBeTrue()
        ->and($hr->hasPermissionTo('organization.view'))->toBeTrue()
        ->and($hr->hasPermissionTo('payroll.run'))->toBeFalse();

    $payroll = Role::findByName('payroll_officer');
    expect($payroll->hasPermissionTo('payroll.run'))->toBeTrue()
        ->and($payroll->hasPermissionTo('organization.create'))->toBeFalse();
});

test('super admin bypasses all authorization gate checks', function () {
    $this->seed(RoleAndPermissionSeeder::class);

    $superAdmin = User::factory()->create();
    $superAdmin->assignRole('super_admin');

    // Super Admin should be authorized for any ability via Gate::before
    expect(Gate::forUser($superAdmin)->allows('any.arbitrary.permission'))->toBeTrue()
        ->and(Gate::forUser($superAdmin)->allows('payroll.run'))->toBeTrue();

    $employeeUser = User::factory()->create();
    $employeeUser->assignRole('employee');

    expect(Gate::forUser($employeeUser)->allows('payroll.run'))->toBeFalse();
});
