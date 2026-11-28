import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

interface RoleMatrixItem {
    id: number;
    name: string;
    users_count: number;
    permissions: string[];
}

interface SecurityUserItem {
    id: number;
    name: string;
    email: string;
    role: string;
}

export default function SecurityRoles({
    auth,
    roles,
    permissions,
    users,
    flash,
}: PageProps<{
    roles: RoleMatrixItem[];
    permissions: string[];
    users: SecurityUserItem[];
}>) {
    const [tab, setTab] = useState<'users' | 'matrix'>('users');
    const [search, setSearch] = useState('');
    const [savingUserId, setSavingUserId] = useState<number | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const filteredUsers = users.filter((u) => {
        const q = search.toLowerCase().trim();
        if (!q) return true;
        return (
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.role.toLowerCase().includes(q)
        );
    });

    const handleRoleChange = (
        targetUser: SecurityUserItem,
        newRole: string,
    ) => {
        setSavingUserId(targetUser.id);
        setErrorMsg(null);
        router.patch(
            route('security.roles.users.update', targetUser.id),
            { role: newRole },
            {
                preserveScroll: true,
                onError: (errors) => {
                    const msg = Object.values(errors)[0];
                    setErrorMsg(
                        typeof msg === 'string'
                            ? msg
                            : 'Gagal memperbarui peran pengguna.',
                    );
                },
                onFinish: () => setSavingUserId(null),
            },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            Peran &amp; Matriks Hak Akses (RBAC)
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            Tata kelola akses berbasis Spatie Permission untuk
                            menjaga prinsip least-privilege.
                        </p>
                    </div>
                    <div className="inline-flex rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-1 dark:border-[#1F332B] dark:bg-[#0B1310]">
                        <button
                            type="button"
                            onClick={() => setTab('users')}
                            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                tab === 'users'
                                    ? 'bg-[#064E3B] text-white dark:bg-emerald-600'
                                    : 'text-slate-700 dark:text-slate-300'
                            }`}
                        >
                            Penugasan Pengguna ({users.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTab('matrix')}
                            className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                tab === 'matrix'
                                    ? 'bg-[#064E3B] text-white dark:bg-emerald-600'
                                    : 'text-slate-700 dark:text-slate-300'
                            }`}
                        >
                            Matriks Permission ({roles.length})
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Peran & Hak Akses" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {flash?.success && (
                    <div
                        role="status"
                        className="rounded-xl border border-[#064E3B]/20 bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                    >
                        {flash.success}
                    </div>
                )}

                {errorMsg && (
                    <div
                        role="alert"
                        className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                    >
                        {errorMsg}
                    </div>
                )}

                {tab === 'users' ? (
                    <div className="rounded-2xl border border-[#E7E2D8] bg-white shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                        <div className="border-b border-[#E7E2D8] p-4 dark:border-[#1F332B]">
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama pengguna, email, atau peran..."
                                aria-label="Cari pengguna RBAC"
                                className="min-h-[44px] w-full max-w-md rounded-xl border border-slate-300 bg-[#FAF9F6] px-4 py-2 text-sm text-slate-900 focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-100"
                            />
                        </div>

                        <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B]">
                            {filteredUsers.map((u) => {
                                const isSelf = u.id === auth.user.id;
                                return (
                                    <div
                                        key={u.id}
                                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                    {u.name}
                                                </span>
                                                {isSelf && (
                                                    <span className="rounded bg-[#064E3B] px-2 py-0.5 text-[10px] font-bold text-white">
                                                        Akun Anda
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                {u.email}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <select
                                                aria-label={`Ubah peran untuk ${u.name}`}
                                                value={u.role}
                                                disabled={savingUserId === u.id}
                                                onChange={(e) =>
                                                    handleRoleChange(
                                                        u,
                                                        e.target.value,
                                                    )
                                                }
                                                className="min-h-[44px] rounded-xl border border-slate-300 bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-100"
                                            >
                                                {roles.map((r) => (
                                                    <option
                                                        key={r.id}
                                                        value={r.name}
                                                    >
                                                        {r.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-2xl border border-[#E7E2D8] bg-white shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                        <table className="min-w-full divide-y divide-[#E7E2D8] text-xs dark:divide-[#1F332B]">
                            <thead className="bg-[#FAF9F6] dark:bg-[#0B1310]">
                                <tr>
                                    <th className="px-4 py-3 text-left font-bold text-slate-700 dark:text-slate-200">
                                        Permission
                                    </th>
                                    {roles.map((r) => (
                                        <th
                                            key={r.id}
                                            className="px-4 py-3 text-center font-bold text-slate-700 dark:text-slate-200"
                                        >
                                            <div>{r.name}</div>
                                            <div className="text-[10px] font-medium text-slate-600 dark:text-slate-400">
                                                {r.users_count} user
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B]">
                                {permissions.map((perm) => (
                                    <tr key={perm}>
                                        <td className="px-4 py-2.5 font-semibold text-slate-800 dark:text-slate-200">
                                            {perm}
                                        </td>
                                        {roles.map((r) => {
                                            const granted =
                                                r.name === 'super_admin' ||
                                                r.permissions.includes(perm);
                                            return (
                                                <td
                                                    key={`${perm}-${r.id}`}
                                                    className="px-4 py-2.5 text-center"
                                                >
                                                    {granted ? (
                                                        <span className="inline-flex rounded bg-[#ECFDF5] px-2 py-0.5 font-bold text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300">
                                                            Aktif
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-500 dark:text-slate-400">
                                                            -
                                                        </span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
