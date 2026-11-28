<?php

declare(strict_types=1);

namespace App\Http\Controllers\Security;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleMatrixController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()->hasRole('super_admin'), 403, 'Hanya Super Admin yang dapat mengakses Matriks Peran dan Hak Akses.');

        $roles = Role::with('permissions:id,name')
            ->withCount('users')
            ->orderBy('name')
            ->get()
            ->map(fn (Role $r): array => [
                'id' => $r->id,
                'name' => $r->name,
                'users_count' => $r->users_count,
                'permissions' => $r->permissions->pluck('name')->values()->all(),
            ]);

        $permissions = Permission::orderBy('name')->pluck('name')->values()->all();

        $users = User::with('roles:id,name')
            ->orderBy('name')
            ->get()
            ->map(fn (User $u): array => [
                'id' => $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->roles->first()?->name ?? 'employee',
            ]);

        return Inertia::render('Security/Roles', [
            'roles' => $roles,
            'permissions' => $permissions,
            'users' => $users,
        ]);
    }

    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $actor = $request->user();
        abort_unless($actor->hasRole('super_admin'), 403, 'Hanya Super Admin yang dapat mengubah peran pengguna.');

        $validated = $request->validate([
            'role' => ['required', 'string', Rule::exists('roles', 'name')],
        ]);

        if ($user->id === $actor->id && $validated['role'] !== 'super_admin') {
            return back()->withErrors([
                'role' => 'Anda tidak dapat menurunkan peran Super Admin milik akun Anda sendiri.',
            ]);
        }

        $previousRole = $user->getRoleNames()->first() ?? '-';
        $user->syncRoles([$validated['role']]);

        activity()
            ->causedBy($actor)
            ->performedOn($user)
            ->withProperties([
                'previous_role' => $previousRole,
                'new_role' => $validated['role'],
            ])
            ->log('Memperbarui peran pengguna RBAC');

        return back()->with('success', "Peran {$user->name} berhasil diperbarui menjadi {$validated['role']}.");
    }
}
