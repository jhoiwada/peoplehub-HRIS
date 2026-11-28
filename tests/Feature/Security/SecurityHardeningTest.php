<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Spatie\Activitylog\Models\Activity;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

beforeEach(function () {
    Role::firstOrCreate(['name' => 'super_admin']);
    Role::firstOrCreate(['name' => 'hr_admin']);
    Role::firstOrCreate(['name' => 'employee']);
    Permission::firstOrCreate(['name' => 'employee.view']);

    $this->superAdmin = User::factory()->create();
    $this->superAdmin->assignRole('super_admin');

    $this->hrAdmin = User::factory()->create();
    $this->hrAdmin->assignRole('hr_admin');

    $this->employee = User::factory()->create();
    $this->employee->assignRole('employee');
});

test('responses include hardened HTTP security headers', function () {
    $response = $this->get('/');

    $response->assertOk()
        ->assertHeader('X-Frame-Options', 'SAMEORIGIN')
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertHeader('X-Permitted-Cross-Domain-Policies', 'none');

    expect($response->headers->get('Permissions-Policy'))
        ->toContain('geolocation=(self)')
        ->toContain('camera=(self)');
});

test('authenticated user can view sessions and revoke other sessions with valid password', function () {
    DB::table('sessions')->insert([
        'id' => 'foreign-session-123',
        'user_id' => $this->employee->id,
        'ip_address' => '10.0.0.55',
        'user_agent' => 'Chrome/120.0 Windows',
        'payload' => base64_encode('test'),
        'last_activity' => now()->subMinutes(15)->timestamp,
    ]);

    $this->actingAs($this->employee)
        ->get(route('profile.edit'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Profile/Edit')
            ->has('sessions')
        );

    $this->actingAs($this->employee)
        ->delete(route('profile.sessions.destroy-other'), [
            'password' => 'wrong-password',
        ])
        ->assertSessionHasErrors('password');

    $this->actingAs($this->employee)
        ->delete(route('profile.sessions.destroy-other'), [
            'password' => 'password',
        ])
        ->assertSessionHasNoErrors();

    expect(DB::table('sessions')->where('id', 'foreign-session-123')->exists())->toBeFalse();
});

test('only super admin can view role matrix and update user roles with anti lockout protection', function () {
    $this->actingAs($this->employee)
        ->get(route('security.roles.index'))
        ->assertForbidden();

    $this->actingAs($this->hrAdmin)
        ->get(route('security.roles.index'))
        ->assertForbidden();

    $this->actingAs($this->hrAdmin)
        ->patch(route('security.roles.users.update', $this->employee->id), [
            'role' => 'hr_admin',
        ])
        ->assertForbidden();

    $this->actingAs($this->superAdmin)
        ->get(route('security.roles.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Security/Roles')
            ->has('roles')
            ->has('users')
        );

    // Super admin cannot downgrade self
    $this->actingAs($this->superAdmin)
        ->patch(route('security.roles.users.update', $this->superAdmin->id), [
            'role' => 'employee',
        ])
        ->assertSessionHasErrors('role');

    // Super admin can promote employee to hr_admin and logs activity
    $this->actingAs($this->superAdmin)
        ->patch(route('security.roles.users.update', $this->employee->id), [
            'role' => 'hr_admin',
        ])
        ->assertSessionHasNoErrors();

    expect($this->employee->fresh()->hasRole('hr_admin'))->toBeTrue();
    expect(Activity::where('subject_id', $this->employee->id)->where('description', 'Memperbarui peran pengguna RBAC')->exists())->toBeTrue();
});
