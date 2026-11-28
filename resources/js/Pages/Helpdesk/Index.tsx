import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { HelpdeskIndexProps, HelpdeskTicketItem } from '@/types/helpdesk';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function HelpdeskIndex({
    personalTickets,
    allTickets,
    stats,
    isHrLegal,
    filters,
    categories,
}: HelpdeskIndexProps) {
    const [activeTab, setActiveTab] = useState<'my' | 'manage'>('my');

    const handleFilterChange = (key: string, value: string) => {
        router.get(
            route('helpdesk.index'),
            { ...filters, [key]: value },
            { preserveState: true, preserveScroll: true },
        );
    };

    const renderStatusBadge = (statusLabel: string, statusColor: string) => {
        let colorClasses =
            'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        if (statusColor === 'blue') {
            colorClasses =
                'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
        } else if (statusColor === 'indigo') {
            colorClasses =
                'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300';
        } else if (statusColor === 'amber') {
            colorClasses =
                'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
        } else if (statusColor === 'purple') {
            colorClasses =
                'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300';
        } else if (statusColor === 'green') {
            colorClasses =
                'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
        } else if (statusColor === 'red') {
            colorClasses =
                'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
        }

        return (
            <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorClasses}`}
            >
                {statusLabel}
            </span>
        );
    };

    const renderPriorityBadge = (
        priorityLabel: string,
        priorityColor: string,
    ) => {
        let colorClasses =
            'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300';
        if (priorityColor === 'blue') {
            colorClasses =
                'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300';
        } else if (priorityColor === 'amber') {
            colorClasses =
                'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
        } else if (priorityColor === 'red') {
            colorClasses =
                'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 font-bold';
        }

        return (
            <span
                className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${colorClasses}`}
            >
                {priorityLabel}
            </span>
        );
    };

    const renderTicketTable = (
        tickets: HelpdeskTicketItem[],
        showReporter = false,
    ) => {
        if (tickets.length === 0) {
            return (
                <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                    <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                        />
                    </svg>
                    <p className="mt-4 text-base font-medium text-gray-700 dark:text-gray-300">
                        Tidak ada tiket pengaduan.
                    </p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Belum ada tiket atau pengaduan dalam daftar ini.
                    </p>
                </div>
            );
        }

        return (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Nomor & Subjek
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Kategori
                            </th>
                            {showReporter && (
                                <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                                >
                                    Pelapor
                                </th>
                            )}
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Prioritas & SLA
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Status
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Penanggung Jawab
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Aksi
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                        {tickets.map((t) => (
                            <tr
                                key={t.id}
                                className="hover:bg-gray-50 dark:hover:bg-gray-700/40"
                            >
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                            {t.ticket_number}
                                        </span>
                                        {t.is_whistleblowing && (
                                            <span className="inline-flex items-center rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">
                                                WBS
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-0.5 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                        {t.subject}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        Diajukan pada {t.created_at}
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-800 dark:bg-slate-700 dark:text-slate-300">
                                        {t.category_label}
                                    </span>
                                </td>
                                {showReporter && (
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                            {t.reporter_display}
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                            {t.department}
                                        </div>
                                    </td>
                                )}
                                <td className="whitespace-nowrap px-6 py-4">
                                    <div>
                                        {renderPriorityBadge(
                                            t.priority_label,
                                            t.priority_color,
                                        )}
                                    </div>
                                    {t.sla_due_at && (
                                        <div
                                            className={`mt-1 text-xs ${t.is_overdue ? 'font-semibold text-rose-600 dark:text-rose-400' : 'text-gray-500 dark:text-gray-400'}`}
                                        >
                                            {t.is_overdue
                                                ? 'SLA Lewat: '
                                                : 'SLA: '}
                                            {t.sla_due_at}
                                        </div>
                                    )}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    {renderStatusBadge(
                                        t.status_label,
                                        t.status_color,
                                    )}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                    {t.assigned_to_name ? (
                                        <span className="font-medium text-gray-900 dark:text-gray-100">
                                            {t.assigned_to_name}
                                        </span>
                                    ) : (
                                        <span className="text-xs italic text-gray-400">
                                            Belum Ditugaskan
                                        </span>
                                    )}
                                </td>
                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                    <Link
                                        href={route('helpdesk.show', t.uuid)}
                                        className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-100 hover:text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                                    >
                                        Buka Tiket
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Helpdesk & Pengaduan Karyawan (HR-17)
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Kanal pelaporan keluhan kerja (*grievance*),
                            pertanyaan kebijakan, dan pengaduan rahasia
                            (*whistleblowing system*).
                        </p>
                    </div>
                    <div>
                        <Link
                            href={route('helpdesk.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                        >
                            + Buat Tiket / Pengaduan Baru
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Helpdesk & Pengaduan Karyawan" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Tiket Aktif
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {stats.active_count}
                                </span>
                                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                                    Dalam Proses
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Dalam Investigasi
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                    {stats.investigation_count}
                                </span>
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Penanganan
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Selesai / Ditutup
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                    {stats.resolved_count}
                                </span>
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Tuntas
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Whistleblowing (WBS)
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                    {stats.whistleblowing_count}
                                </span>
                                <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                                    Rahasia / Etika
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
                        <div className="border-b border-gray-200 px-4 dark:border-gray-700 sm:px-6">
                            <nav className="-mb-px flex space-x-6">
                                <button
                                    onClick={() => setActiveTab('my')}
                                    className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-4 text-sm font-medium ${
                                        activeTab === 'my'
                                            ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                                >
                                    Tiket & Pengaduan Saya
                                    <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                        {personalTickets.length}
                                    </span>
                                </button>

                                {isHrLegal && (
                                    <button
                                        onClick={() => setActiveTab('manage')}
                                        className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-4 text-sm font-medium ${
                                            activeTab === 'manage'
                                                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                    >
                                        Kelola Seluruh Tiket (HR & Investigator)
                                        <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300">
                                            {allTickets.length}
                                        </span>
                                    </button>
                                )}
                            </nav>
                        </div>

                        {/* Filter Bar (Only for manage tab) */}
                        {activeTab === 'manage' && (
                            <div className="dark:bg-gray-750 flex flex-wrap gap-4 border-b border-gray-200 bg-gray-50 p-4 dark:border-gray-700">
                                <div className="min-w-[180px]">
                                    <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                                        Kategori Pengaduan
                                    </label>
                                    <select
                                        value={filters.category}
                                        onChange={(e) =>
                                            handleFilterChange(
                                                'category',
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-xs dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                                    >
                                        <option value="">Semua Kategori</option>
                                        {categories.map((c) => (
                                            <option
                                                key={c.value}
                                                value={c.value}
                                            >
                                                {c.label}{' '}
                                                {c.is_wbs ? '(WBS)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="min-w-[150px]">
                                    <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                                        Status
                                    </label>
                                    <select
                                        value={filters.status}
                                        onChange={(e) =>
                                            handleFilterChange(
                                                'status',
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-xs dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                                    >
                                        <option value="">Semua Status</option>
                                        <option value="submitted">
                                            Diajukan
                                        </option>
                                        <option value="assigned">
                                            Ditugaskan
                                        </option>
                                        <option value="in_investigation">
                                            Sedang Investigasi
                                        </option>
                                        <option value="waiting_employee">
                                            Menunggu Tanggapan
                                        </option>
                                        <option value="resolved">
                                            Selesai
                                        </option>
                                        <option value="closed">Ditutup</option>
                                    </select>
                                </div>

                                <div className="min-w-[150px]">
                                    <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                                        Prioritas
                                    </label>
                                    <select
                                        value={filters.priority}
                                        onChange={(e) =>
                                            handleFilterChange(
                                                'priority',
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 text-xs dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                                    >
                                        <option value="">
                                            Semua Prioritas
                                        </option>
                                        <option value="urgent">
                                            Kritis (Urgent)
                                        </option>
                                        <option value="high">
                                            Tinggi (High)
                                        </option>
                                        <option value="medium">
                                            Sedang (Medium)
                                        </option>
                                        <option value="low">
                                            Rendah (Low)
                                        </option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* Content Area */}
                        <div className="p-4 sm:p-6">
                            {activeTab === 'my' &&
                                renderTicketTable(personalTickets, false)}
                            {activeTab === 'manage' &&
                                renderTicketTable(allTickets, true)}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
