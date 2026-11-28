import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    BulkOvertimeOrderItem,
    OvertimeProjectItem,
} from '@/types/bulkOvertime';
import { Head, Link, router, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface DepartmentOption {
    id: number;
    name: string;
    code?: string;
}

interface StatusOption {
    value: string;
    label: string;
}

interface Props {
    orders: {
        data: BulkOvertimeOrderItem[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        current_page: number;
        last_page: number;
        total: number;
    };
    projects: OvertimeProjectItem[];
    metrics: {
        total_orders: number;
        active_orders: number;
        total_hours: number;
        total_projects: number;
    };
    departments: DepartmentOption[];
    statuses: StatusOption[];
    filters: {
        status?: string;
        department_id?: string;
        search?: string;
    };
}

export default function Index({
    orders,
    projects,
    metrics,
    departments,
    statuses,
    filters,
}: Props) {
    const [activeTab, setActiveTab] = useState<'orders' | 'projects'>('orders');
    const [showProjectModal, setShowProjectModal] = useState(false);

    // Filter SPL
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [deptFilter, setDeptFilter] = useState(filters.department_id || '');
    const [searchQuery, setSearchQuery] = useState(filters.search || '');

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('overtime.bulk.index'),
            {
                status: statusFilter || undefined,
                department_id: deptFilter || undefined,
                search: searchQuery || undefined,
            },
            { preserveState: true },
        );
    };

    const handleReset = () => {
        setStatusFilter('');
        setDeptFilter('');
        setSearchQuery('');
        router.get(route('overtime.bulk.index'));
    };

    // Form Proyek Baru
    const {
        data: projectForm,
        setData: setProjectForm,
        post: postProject,
        processing: projectProcessing,
        reset: resetProject,
        errors: projectErrors,
    } = useForm({
        code: '',
        name: '',
        description: '',
        department_id: '',
        budget_hours: '',
        budget_amount: '',
        start_date: new Date().toISOString().split('T')[0],
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
            .toISOString()
            .split('T')[0],
    });

    const submitProject = (e: React.FormEvent) => {
        e.preventDefault();
        postProject(route('overtime.bulk.projects.store'), {
            onSuccess: () => {
                setShowProjectModal(false);
                resetProject();
            },
        });
    };

    const renderStatusBadge = (label: string, color: string) => {
        const colorClasses: Record<string, string> = {
            blue: 'bg-blue-100 text-blue-800 border-blue-200',
            green: 'bg-emerald-100 text-emerald-800 border-emerald-200',
            amber: 'bg-amber-100 text-amber-800 border-amber-200',
            rose: 'bg-rose-100 text-rose-800 border-rose-200',
            gray: 'bg-gray-100 text-gray-800 border-gray-200',
        };
        const cls = colorClasses[color] || colorClasses.gray;
        return (
            <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`}
            >
                {label}
            </span>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                                Operasional Lembur
                            </span>
                        </div>
                        <h2 className="mt-1 text-2xl font-bold text-gray-900">
                            Lembur Massal & Proyek Khusus
                        </h2>
                        <p className="text-sm text-gray-600">
                            Penerbitan Surat Perintah Kerja Lembur (SPL
                            Kolektif) dan pengendalian pagu anggaran lembur
                            proyek.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={route('overtime.bulk.analytics')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                        >
                            <svg
                                className="mr-1.5 h-4 w-4 text-gray-500"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                />
                            </svg>
                            Analitik Pagu
                        </Link>
                        <Link
                            href={route('overtime.bulk.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
                        >
                            <svg
                                className="mr-1.5 h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4v16m8-8H4"
                                />
                            </svg>
                            Terbitkan SPL Massal
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Lembur Massal & SPL Kolektif" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Kartu Metrik Ringkasan */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Total SPL Kolektif
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-gray-900">
                            {metrics.total_orders}
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-blue-600">
                            SPL Aktif
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-blue-700">
                            {metrics.active_orders}
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">
                            Total Jam Lembur
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                            {metrics.total_hours} Jam
                        </p>
                    </div>
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-purple-600">
                            Proyek Berjalan
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-purple-700">
                            {metrics.total_projects}
                        </p>
                    </div>
                </div>

                {/* Tab Navigasi */}
                <div className="flex items-center justify-between border-b border-gray-200">
                    <nav className="flex space-x-6">
                        <button
                            type="button"
                            onClick={() => setActiveTab('orders')}
                            className={`flex min-h-[44px] items-center gap-2 border-b-2 px-1 py-3 text-sm font-bold transition-colors ${
                                activeTab === 'orders'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <span>Daftar SPL Kolektif</span>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                                {orders.total}
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('projects')}
                            className={`flex min-h-[44px] items-center gap-2 border-b-2 px-1 py-3 text-sm font-bold transition-colors ${
                                activeTab === 'projects'
                                    ? 'border-indigo-600 text-indigo-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <span>Proyek & Pagu Anggaran Lembur</span>
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                                {projects.length}
                            </span>
                        </button>
                    </nav>

                    {activeTab === 'projects' && (
                        <button
                            type="button"
                            onClick={() => setShowProjectModal(true)}
                            className="inline-flex min-h-[38px] items-center rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-black"
                        >
                            + Tambah Proyek Lembur
                        </button>
                    )}
                </div>

                {/* TAB 1: DAFTAR SPL KOLEKTIF */}
                {activeTab === 'orders' && (
                    <div className="space-y-4">
                        {/* Filter Bar */}
                        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                            <form
                                onSubmit={handleSearch}
                                className="grid grid-cols-1 items-end gap-3 sm:grid-cols-4"
                            >
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-gray-700">
                                        Cari Nomor SPL / Judul
                                    </label>
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Nomor SPL atau judul..."
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-gray-700">
                                        Departemen
                                    </label>
                                    <select
                                        value={deptFilter}
                                        onChange={(e) =>
                                            setDeptFilter(e.target.value)
                                        }
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        <option value="">
                                            Semua Departemen
                                        </option>
                                        {departments.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-gray-700">
                                        Status SPL
                                    </label>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) =>
                                            setStatusFilter(e.target.value)
                                        }
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    >
                                        <option value="">Semua Status</option>
                                        {statuses.map((s) => (
                                            <option
                                                key={s.value}
                                                value={s.value}
                                            >
                                                {s.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="submit"
                                        className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black"
                                    >
                                        Filter
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleReset}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200"
                                    >
                                        Reset
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Tabel SPL */}
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                                    <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-700">
                                        <tr>
                                            <th className="px-6 py-3.5">
                                                Nomor & Judul SPL
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Tanggal & Jam
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Divisi / Proyek
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Karyawan & Jam
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Kompensasi
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Status
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {orders.data.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    className="px-6 py-12 text-center text-gray-500"
                                                >
                                                    <p className="font-medium text-gray-700">
                                                        Belum ada Surat Perintah
                                                        Lembur Massal.
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Gunakan tombol
                                                        "Terbitkan SPL Massal"
                                                        untuk memulai.
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            orders.data.map((item) => (
                                                <tr
                                                    key={item.uuid}
                                                    className="transition-colors hover:bg-gray-50/75"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-mono text-xs font-bold text-indigo-700">
                                                            {item.order_number}
                                                        </div>
                                                        <div className="mt-0.5 font-semibold text-gray-900">
                                                            {item.title}
                                                        </div>
                                                        <div className="text-[11px] text-gray-500">
                                                            Oleh:{' '}
                                                            {item.creator_name ||
                                                                'Manajemen'}
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-medium text-gray-900">
                                                            {item.date}
                                                        </div>
                                                        <div className="font-mono text-xs text-gray-500">
                                                            {item.time}
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="text-gray-900">
                                                            {
                                                                item.department_name
                                                            }
                                                        </div>
                                                        {item.project_name && (
                                                            <div className="mt-0.5 inline-block rounded bg-indigo-50 px-1.5 py-0.5 text-xs font-medium text-indigo-600">
                                                                {
                                                                    item.project_name
                                                                }
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-bold text-gray-900">
                                                            {
                                                                item.total_employees
                                                            }{' '}
                                                            Karyawan
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {item.total_hours}{' '}
                                                            Jam total
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <span className="inline-flex items-center rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                                            {
                                                                item.compensation_type_label
                                                            }
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        {renderStatusBadge(
                                                            item.status_label,
                                                            item.status_color,
                                                        )}
                                                    </td>
                                                    <td className="space-x-2 whitespace-nowrap px-6 py-4 text-right">
                                                        <Link
                                                            href={route(
                                                                'overtime.bulk.print',
                                                                item.uuid,
                                                            )}
                                                            className="inline-flex min-h-[36px] items-center rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:bg-gray-50"
                                                            title="Cetak Surat Perintah Kerja Lembur"
                                                        >
                                                            <svg
                                                                className="mr-1 h-3.5 w-3.5 text-gray-500"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    strokeWidth={
                                                                        2
                                                                    }
                                                                    d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                                                />
                                                            </svg>
                                                            Cetak
                                                        </Link>
                                                        <Link
                                                            href={route(
                                                                'overtime.bulk.show',
                                                                item.uuid,
                                                            )}
                                                            className="inline-flex min-h-[36px] items-center rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                                                        >
                                                            Detail
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {orders.links.length > 3 && (
                                <div className="flex items-center justify-between border-t border-gray-200 px-6 py-4">
                                    <div className="text-xs text-gray-500">
                                        Halaman {orders.current_page} dari{' '}
                                        {orders.last_page}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {orders.links.map((link, idx) => (
                                            <Link
                                                key={idx}
                                                href={link.url || '#'}
                                                preserveState
                                                className={`flex min-h-[36px] min-w-[36px] items-center justify-center rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                                                    link.active
                                                        ? 'bg-indigo-600 text-white'
                                                        : link.url
                                                          ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                                                          : 'cursor-not-allowed text-gray-300'
                                                }`}
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 2: PROYEK & PAGU ANGGARAN LEMBUR */}
                {activeTab === 'projects' && (
                    <div className="space-y-4">
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                                <div>
                                    <h3 className="text-base font-bold text-gray-900">
                                        Pagu Anggaran & Kuota Jam Lembur Proyek
                                    </h3>
                                    <p className="mt-0.5 text-xs text-gray-500">
                                        Pemantauan batas maksimum jam lembur per
                                        inisiatif atau proyek khusus
                                    </p>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                                    <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-700">
                                        <tr>
                                            <th className="px-6 py-3.5">
                                                Kode & Nama Proyek
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Departemen
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Kuota Jam Lembur
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Terpakai
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Sisa Kuota
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Utilitas (%)
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {projects.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={7}
                                                    className="px-6 py-12 text-center text-gray-500"
                                                >
                                                    <p className="font-medium text-gray-700">
                                                        Belum ada proyek lembur
                                                        terdaftar.
                                                    </p>
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        Daftarkan proyek baru
                                                        untuk mengendalikan
                                                        kuota anggaran jam
                                                        lembur.
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            projects.map((p) => {
                                                const isOver =
                                                    p.utilization_pct >= 100;
                                                const isNear =
                                                    p.utilization_pct >= 80 &&
                                                    !isOver;
                                                return (
                                                    <tr
                                                        key={p.uuid}
                                                        className="transition-colors hover:bg-gray-50/75"
                                                    >
                                                        <td className="whitespace-nowrap px-6 py-4">
                                                            <span className="block font-mono text-xs font-bold text-gray-600">
                                                                {p.code}
                                                            </span>
                                                            <span className="font-bold text-gray-900">
                                                                {p.name}
                                                            </span>
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4 text-gray-700">
                                                            {p.department_name}
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4 font-bold text-gray-900">
                                                            {p.budget_hours} Jam
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4 font-medium text-indigo-700">
                                                            {p.used_hours} Jam
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4 font-medium text-emerald-700">
                                                            {p.remaining_hours}{' '}
                                                            Jam
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4">
                                                            <div className="flex items-center gap-2">
                                                                <div className="h-2 w-24 overflow-hidden rounded-full bg-gray-200">
                                                                    <div
                                                                        className={`h-2 rounded-full ${
                                                                            isOver
                                                                                ? 'bg-rose-600'
                                                                                : isNear
                                                                                  ? 'bg-amber-500'
                                                                                  : 'bg-emerald-500'
                                                                        }`}
                                                                        style={{
                                                                            width: `${Math.min(100, p.utilization_pct)}%`,
                                                                        }}
                                                                    />
                                                                </div>
                                                                <span
                                                                    className={`text-xs font-bold ${
                                                                        isOver
                                                                            ? 'text-rose-700'
                                                                            : isNear
                                                                              ? 'text-amber-700'
                                                                              : 'text-gray-700'
                                                                    }`}
                                                                >
                                                                    {
                                                                        p.utilization_pct
                                                                    }
                                                                    %
                                                                </span>
                                                            </div>
                                                            {isOver && (
                                                                <span className="mt-0.5 block text-[10px] font-semibold text-rose-600">
                                                                    Melebihi
                                                                    Kuota
                                                                </span>
                                                            )}
                                                            {isNear && (
                                                                <span className="mt-0.5 block text-[10px] font-semibold text-amber-600">
                                                                    Mendekati
                                                                    Kuota
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="whitespace-nowrap px-6 py-4">
                                                            {renderStatusBadge(
                                                                p.status_label,
                                                                p.status_color,
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* MODAL TAMBAH PROYEK LEMBUR */}
                {showProjectModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
                        <div className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl">
                            <div className="flex items-center justify-between border-b pb-3">
                                <h3 className="text-lg font-bold text-gray-900">
                                    Tambah Proyek Lembur Baru
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowProjectModal(false)}
                                    className="p-1 text-gray-400 hover:text-gray-600"
                                >
                                    ✕
                                </button>
                            </div>

                            <form
                                onSubmit={submitProject}
                                className="space-y-4"
                            >
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-gray-700">
                                            Kode Proyek{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            value={projectForm.code}
                                            onChange={(e) =>
                                                setProjectForm(
                                                    'code',
                                                    e.target.value.toUpperCase(),
                                                )
                                            }
                                            placeholder="Contoh: PRJ-MIG-2026"
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm uppercase"
                                            required
                                        />
                                        {projectErrors.code && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {projectErrors.code}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-gray-700">
                                            Departemen (Opsional)
                                        </label>
                                        <select
                                            value={projectForm.department_id}
                                            onChange={(e) =>
                                                setProjectForm(
                                                    'department_id',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                        >
                                            <option value="">
                                                Lintas Departemen
                                            </option>
                                            {departments.map((d) => (
                                                <option key={d.id} value={d.id}>
                                                    {d.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-gray-700">
                                        Nama Proyek / Inisiatif{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={projectForm.name}
                                        onChange={(e) =>
                                            setProjectForm(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: Migrasi Server & Database Q4"
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                        required
                                    />
                                    {projectErrors.name && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {projectErrors.name}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-gray-700">
                                            Pagu Kuota Jam{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="number"
                                            step="0.5"
                                            min="1"
                                            value={projectForm.budget_hours}
                                            onChange={(e) =>
                                                setProjectForm(
                                                    'budget_hours',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: 120 (Jam)"
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                            required
                                        />
                                        {projectErrors.budget_hours && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {projectErrors.budget_hours}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-gray-700">
                                            Estimasi Anggaran (Rp)
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={projectForm.budget_amount}
                                            onChange={(e) =>
                                                setProjectForm(
                                                    'budget_amount',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Opsional (Rp)"
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-gray-700">
                                            Tanggal Mulai
                                        </label>
                                        <input
                                            type="date"
                                            value={projectForm.start_date}
                                            onChange={(e) =>
                                                setProjectForm(
                                                    'start_date',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-gray-700">
                                            Tanggal Selesai
                                        </label>
                                        <input
                                            type="date"
                                            value={projectForm.end_date}
                                            onChange={(e) =>
                                                setProjectForm(
                                                    'end_date',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-2 border-t pt-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowProjectModal(false)
                                        }
                                        className="min-h-[44px] rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={projectProcessing}
                                        className="min-h-[44px] rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow hover:bg-indigo-700 disabled:opacity-50"
                                    >
                                        {projectProcessing
                                            ? 'Menyimpan...'
                                            : 'Simpan Proyek'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
