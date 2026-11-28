<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // 1. Create permissions
        $permissions = [
            // Organization
            'organization.view',
            'organization.create',
            'organization.update',
            'organization.delete',

            // Employee
            'employee.view',
            'employee.create',
            'employee.update',
            'employee.delete',

            // Attendance
            'attendance.view',
            'attendance.manage',
            'attendance.correct',

            // Leave
            'leave.view',
            'leave.apply',
            'leave.approve',

            // Payroll
            'payroll.view',
            'payroll.run',
            'payroll.manage',
            'payslip.view_any',

            // Announcement
            'announcement.view',
            'announcement.manage',
        ];

        foreach ($permissions as $permission) {
            Permission::findOrCreate($permission, 'web');
        }

        // 2. Create roles and assign permissions
        $superAdmin = Role::findOrCreate('super_admin', 'web');
        // super_admin bypasses checks via Gate::before in AppServiceProvider

        $hrAdmin = Role::findOrCreate('hr_admin', 'web');
        $hrAdmin->syncPermissions([
            'organization.view',
            'organization.create',
            'organization.update',
            'employee.view',
            'employee.create',
            'employee.update',
            'attendance.view',
            'attendance.manage',
            'leave.view',
            'leave.approve',
            'announcement.view',
            'announcement.manage',
        ]);

        $payrollOfficer = Role::findOrCreate('payroll_officer', 'web');
        $payrollOfficer->syncPermissions([
            'employee.view',
            'payroll.view',
            'payroll.run',
            'payroll.manage',
            'payslip.view_any',
            'announcement.view',
        ]);

        $manager = Role::findOrCreate('manager', 'web');
        $manager->syncPermissions([
            'employee.view',
            'attendance.view',
            'leave.view',
            'leave.apply',
            'leave.approve',
            'announcement.view',
        ]);

        $employee = Role::findOrCreate('employee', 'web');
        $employee->syncPermissions([
            'attendance.view',
            'leave.view',
            'leave.apply',
            'announcement.view',
        ]);
    }
}
