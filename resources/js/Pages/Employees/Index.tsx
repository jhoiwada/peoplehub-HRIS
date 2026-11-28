import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Branch, Department, Employee, PaginatedData } from '@/types/employee';
import { Head, Link, router } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    employees: PaginatedData<Employee>;
    filters: {
        search?: string;
        branch_id?: string;
        department_id?: string;
        status?: string;
    };
    branches: Branch[];
    departments: Department[];
    statuses: { value: string; label: string }[];
}

export default function Index({
    employees,
    filters,
    branches,
    departments,
    statuses,
}: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [branchId, setBranchId] = useState(filters.branch_id || '');
    const [departmentId, setDepartmentId] = useState(
        filters.department_id || '',
    );
    const [status, setStatus] = useState(filters.status || '');
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

    const handleFilter = (e?: React.FormEvent) => {
        if (e) {
            e.preventDefault();
        }
        router.get(
            route('employees.index'),
            {
                search: search || undefined,
                branch_id: branchId || undefined,
                department_id: departmentId || undefined,
                status: status || undefined,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const handleReset = () => {
        setSearch('');
        setBranchId('');
        setDepartmentId('');
        setStatus('');
        router.get(
            route('employees.index'),
            {},
            { preserveState: true, replace: true },
        );
    };

    const getInitials = (name: string): string => {
        return name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    };

    const getStatusBadge = (empStatus: string) => {
        switch (empStatus) {
            case 'active':
                return (
                    <span className="inline-flex items-center rounded border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Aktif
                    </span>
                );
            case 'probation':
                return (
                    <span className="inline-flex items-center rounded border border-amber-300 bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Probation
                    </span>
                );
            case 'inactive':
                return (
                    <span className="inline-flex items-center rounded border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Nonaktif
                    </span>
                );
            case 'resigned':
                return (
                    <span className="inline-flex items-center rounded border border-zinc-300 bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        Resign
                    </span>
                );
            case 'terminated':
                return (
                    <span className="inline-flex items-center rounded border border-rose-300 bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-300">
                        Terminasi
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                        {empStatus}
                    </span>
                );
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            Direktori Karyawan
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            Kelola data induk personil, penempatan cabang, dan
                            struktur jabatan organisasi.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('employees.import.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors duration-150 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            <svg
                                className="mr-2 h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                                />
                            </svg>
                            Import Karyawan
                        </Link>
                        <Link
                            href={route('employees.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
                        >
                            Tambah Karyawan
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Direktori Karyawan" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Filter Panel */}
                    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                        <form
                            onSubmit={handleFilter}
                            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
                        >
                            {/* Input Cari */}
                            <div className="lg:col-span-2">
                                <label
                                    htmlFor="search"
                                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Cari Karyawan
                                </label>
                                <input
                                    id="search"
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Ketik nama atau nomor induk..."
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                />
                            </div>

                            {/* Cabang */}
                            <div>
                                <label
                                    htmlFor="branch_id"
                                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Cabang
                                </label>
                                <select
                                    id="branch_id"
                                    value={branchId}
                                    onChange={(e) =>
                                        setBranchId(e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    <option value="">Semua Cabang</option>
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name} ({b.code})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Departemen */}
                            <div>
                                <label
                                    htmlFor="department_id"
                                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Departemen
                                </label>
                                <select
                                    id="department_id"
                                    value={departmentId}
                                    onChange={(e) =>
                                        setDepartmentId(e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    <option value="">Semua Departemen</option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Status */}
                            <div>
                                <label
                                    htmlFor="status"
                                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Status
                                </label>
                                <select
                                    id="status"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-1 focus:ring-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    <option value="">Semua Status</option>
                                    {statuses.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Tombol Terapkan & Reset */}
                            <div className="flex items-end gap-2">
                                <button
                                    type="submit"
                                    className="min-h-[44px] flex-1 rounded bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                                >
                                    Terapkan
                                </button>
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="min-h-[44px] rounded bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
                                >
                                    Reset
                                </button>
                            </div>
                        </form>

                        {/* View Mode Toggle & Total Count */}
                        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
                            <span className="text-xs text-slate-600 dark:text-slate-400">
                                Menampilkan{' '}
                                <strong className="text-slate-900 dark:text-slate-100">
                                    {employees.total}
                                </strong>{' '}
                                karyawan terdaftar
                            </span>
                            <div className="inline-flex rounded border border-slate-300 bg-slate-100 p-0.5 dark:border-slate-600 dark:bg-slate-900">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('table')}
                                    className={`min-h-[36px] rounded px-3 py-1 text-xs font-medium transition-colors ${
                                        viewMode === 'table'
                                            ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                                    }`}
                                >
                                    Tabel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('grid')}
                                    className={`min-h-[36px] rounded px-3 py-1 text-xs font-medium transition-colors ${
                                        viewMode === 'grid'
                                            ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                                    }`}
                                >
                                    Kartu Kontak
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Data Display */}
                    {employees.data.length === 0 ? (
                        <div className="rounded-lg border border-slate-200 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-800">
                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-700">
                                <span className="text-xl font-bold">?</span>
                            </div>
                            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                Tidak ada data karyawan
                            </h2>
                            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600 dark:text-slate-400">
                                Belum ada personil yang sesuai dengan kriteria
                                penyaringan di atas. Silakan ubah filter atau
                                tambahkan data karyawan baru.
                            </p>
                            <div className="mt-5">
                                <button
                                    type="button"
                                    onClick={handleReset}
                                    className="min-h-[44px] rounded bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"
                                >
                                    Bersihkan Penyaring
                                </button>
                            </div>
                        </div>
                    ) : viewMode === 'table' ? (
                        /* Tabel Operasional (Desktop) + Kartu Ringkas (Mobile) */
                        <div className="overflow-hidden rounded-xl border border-[#E7E2D8] bg-white shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                            {/* Mobile Card List */}
                            <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B] md:hidden">
                                {employees.data.map((emp) => (
                                    <div key={emp.id} className="space-y-3 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#064E3B] text-sm font-bold text-white">
                                                    {getInitials(emp.full_name)}
                                                </div>
                                                <div className="min-w-0">
                                                    <Link
                                                        href={route(
                                                            'employees.show',
                                                            emp.id,
                                                        )}
                                                        className="block truncate text-sm font-bold text-slate-900 dark:text-slate-100"
                                                    >
                                                        {emp.full_name}
                                                    </Link>
                                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                                        {emp.employee_number} |{' '}
                                                        {emp.position?.name ||
                                                            'Staf'}
                                                    </p>
                                                </div>
                                            </div>
                                            {getStatusBadge(emp.status)}
                                        </div>
                                        <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
                                            <span>
                                                {emp.department?.name || '-'} (
                                                {emp.branch?.name || '-'})
                                            </span>
                                            <Link
                                                href={route(
                                                    'employees.show',
                                                    emp.id,
                                                )}
                                                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#E7E2D8] bg-[#FAF9F6] px-3 py-1.5 font-semibold text-[#064E3B] dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-emerald-300"
                                            >
                                                Detail
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="hidden overflow-x-auto md:block">
                                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                                    <thead className="bg-slate-50 dark:bg-slate-900/60">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-6 py-3.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Karyawan
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Jabatan & Departemen
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Cabang
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Status Kepegawaian
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Status Akun
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3.5 text-right text-xs font-semibold text-slate-700 dark:text-slate-300"
                                            >
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-700 dark:bg-slate-800">
                                        {employees.data.map((emp) => (
                                            <tr
                                                key={emp.id}
                                                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-700/50"
                                            >
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                                                            {getInitials(
                                                                emp.full_name,
                                                            )}
                                                        </div>
                                                        <div>
                                                            <Link
                                                                href={route(
                                                                    'employees.show',
                                                                    emp.id,
                                                                )}
                                                                className="text-sm font-semibold text-slate-900 hover:text-emerald-700 focus:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:text-slate-100 dark:hover:text-emerald-400"
                                                            >
                                                                {emp.full_name}
                                                            </Link>
                                                            <div className="font-mono text-xs text-slate-500">
                                                                {
                                                                    emp.employee_number
                                                                }
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                                        {emp.position?.name ||
                                                            'Belum Ditentukan'}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        {emp.department?.name ||
                                                            ''}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="text-sm text-slate-800 dark:text-slate-200">
                                                        {emp.branch?.name || ''}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        Kode:{' '}
                                                        {emp.branch?.code || ''}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <div className="text-xs font-medium capitalize text-slate-700 dark:text-slate-300">
                                                        {emp.employment_status}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        Sejak {emp.join_date}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4">
                                                    {getStatusBadge(emp.status)}
                                                </td>
                                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                                    <Link
                                                        href={route(
                                                            'employees.show',
                                                            emp.id,
                                                        )}
                                                        className="inline-flex min-h-[44px] items-center rounded px-3 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:text-emerald-400 dark:hover:bg-emerald-950/60"
                                                    >
                                                        Detail
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        /* Kartu Kontak Grid View */
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {employees.data.map((emp) => (
                                <div
                                    key={emp.id}
                                    className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-colors hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-500"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-200 text-base font-bold text-slate-800 dark:bg-slate-700 dark:text-slate-200">
                                                {getInitials(emp.full_name)}
                                            </div>
                                            <div>
                                                <Link
                                                    href={route(
                                                        'employees.show',
                                                        emp.id,
                                                    )}
                                                    className="text-base font-bold text-slate-900 hover:text-blue-800 dark:text-slate-100 dark:hover:text-blue-400"
                                                >
                                                    {emp.full_name}
                                                </Link>
                                                <div className="font-mono text-xs text-slate-500">
                                                    {emp.employee_number}
                                                </div>
                                            </div>
                                        </div>
                                        {getStatusBadge(emp.status)}
                                    </div>

                                    <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs dark:border-slate-700/60">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">
                                                Jabatan:
                                            </span>
                                            <span className="font-medium text-slate-800 dark:text-slate-200">
                                                {emp.position?.name || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">
                                                Departemen:
                                            </span>
                                            <span className="font-medium text-slate-800 dark:text-slate-200">
                                                {emp.department?.name || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">
                                                Cabang:
                                            </span>
                                            <span className="font-medium text-slate-800 dark:text-slate-200">
                                                {emp.branch?.name || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">
                                                Status Kontrak:
                                            </span>
                                            <span className="font-medium capitalize text-slate-800 dark:text-slate-200">
                                                {emp.employment_status}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-700/60">
                                        <Link
                                            href={route(
                                                'employees.show',
                                                emp.id,
                                            )}
                                            className="inline-flex min-h-[44px] w-full items-center justify-center rounded bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                                        >
                                            Buka Profil Lengkap
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination */}
                    {employees.links && employees.links.length > 3 && (
                        <div className="flex items-center justify-between rounded-lg border-t border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:px-6">
                            <div className="hidden sm:block">
                                <p className="text-xs text-slate-700 dark:text-slate-300">
                                    Menampilkan data ke{' '}
                                    <span className="font-semibold">
                                        {employees.from || 0}
                                    </span>{' '}
                                    sampai{' '}
                                    <span className="font-semibold">
                                        {employees.to || 0}
                                    </span>{' '}
                                    dari total{' '}
                                    <span className="font-semibold">
                                        {employees.total}
                                    </span>{' '}
                                    data
                                </p>
                            </div>
                            <div className="flex flex-1 justify-between gap-1 sm:justify-end">
                                {employees.links.map((link, idx) => {
                                    if (!link.url) {
                                        return (
                                            <span
                                                key={idx}
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                                className="inline-flex min-h-[38px] cursor-not-allowed items-center rounded border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400"
                                            />
                                        );
                                    }
                                    return (
                                        <Link
                                            key={idx}
                                            href={link.url}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                            className={`inline-flex min-h-[38px] items-center rounded border px-3 py-1 text-xs font-semibold transition-colors ${
                                                link.active
                                                    ? 'border-emerald-700 bg-emerald-700 text-white'
                                                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                            }`}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
