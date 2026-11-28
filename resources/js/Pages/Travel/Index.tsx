import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BusinessTripIndexProps, BusinessTripItem } from '@/types/travel';
import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

export default function BusinessTripIndex({
    personalTrips,
    stats,
    pendingManagerApprovals,
    pendingFinanceApprovals,
    canApprove,
    isHrFinance,
}: BusinessTripIndexProps) {
    const [activeTab, setActiveTab] = useState<'my' | 'manager' | 'finance'>(
        'my',
    );

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const renderStatusBadge = (statusLabel: string, statusColor: string) => {
        let colorClasses =
            'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        if (statusColor === 'yellow') {
            colorClasses =
                'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300';
        } else if (statusColor === 'blue') {
            colorClasses =
                'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300';
        } else if (statusColor === 'green') {
            colorClasses =
                'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300';
        } else if (statusColor === 'red') {
            colorClasses =
                'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300';
        } else if (statusColor === 'purple') {
            colorClasses =
                'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300';
        }

        return (
            <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${colorClasses}`}
            >
                {statusLabel}
            </span>
        );
    };

    const renderTripTable = (
        trips: BusinessTripItem[],
        showEmployee = false,
    ) => {
        if (trips.length === 0) {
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
                            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                    </svg>
                    <p className="mt-4 text-base font-medium text-gray-700 dark:text-gray-300">
                        Tidak ada data perjalanan dinas.
                    </p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Belum ada pengajuan dinas yang tersedia pada daftar ini.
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
                                Nomor SPPD & Kegiatan
                            </th>
                            {showEmployee && (
                                <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                                >
                                    Karyawan
                                </th>
                            )}
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Rute & Tanggal
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Transportasi
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Uang Muka / Estimasi
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                                Status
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
                        {trips.map((trip) => (
                            <tr
                                key={trip.id}
                                className="hover:bg-gray-50 dark:hover:bg-gray-700/40"
                            >
                                <td className="px-6 py-4">
                                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                        {trip.title}
                                    </div>
                                    <div className="mt-0.5 font-mono text-xs text-gray-500 dark:text-gray-400">
                                        {trip.sppd_number ||
                                            'Nomor SPPD dibuat otomatis saat disetujui'}
                                    </div>
                                </td>
                                {showEmployee && (
                                    <td className="whitespace-nowrap px-6 py-4">
                                        <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                            {trip.employee_name}
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                            {trip.department} ({trip.position})
                                        </div>
                                    </td>
                                )}
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                        {trip.origin} &rarr; {trip.destination}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        {trip.formatted_departure_date} s/d{' '}
                                        {trip.formatted_return_date} (
                                        {trip.total_days} hari)
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    <span className="inline-flex items-center rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-800 dark:bg-slate-700 dark:text-slate-300">
                                        {trip.transport_label}
                                    </span>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                        {formatCurrency(
                                            trip.cash_advance_requested,
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                        Est:{' '}
                                        {formatCurrency(
                                            trip.total_estimated_cost,
                                        )}
                                    </div>
                                </td>
                                <td className="whitespace-nowrap px-6 py-4">
                                    {renderStatusBadge(
                                        trip.status_label,
                                        trip.status_color,
                                    )}
                                </td>
                                <td className="space-x-2 whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                                    <Link
                                        href={route(
                                            'business-trips.show',
                                            trip.uuid,
                                        )}
                                        className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-100 hover:text-indigo-900 dark:bg-indigo-900/30 dark:text-indigo-300 dark:hover:bg-indigo-900/50"
                                    >
                                        Detail
                                    </Link>
                                    {(trip.status === 'approved' ||
                                        trip.status === 'settled') && (
                                        <a
                                            href={route(
                                                'business-trips.print',
                                                trip.uuid,
                                            )}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 hover:text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-300 dark:hover:bg-emerald-900/50"
                                        >
                                            Cetak SPPD
                                        </a>
                                    )}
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
                            Perjalanan Dinas & SPPD (TRV-01)
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Pengelolaan Surat Perintah Perjalanan Dinas, uang
                            muka, persetujuan bertingkat, dan pertanggungjawaban
                            biaya operasional.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('business-trips.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white transition duration-150 ease-in-out hover:bg-indigo-700 focus:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 active:bg-indigo-900"
                        >
                            + Ajukan SPPD Baru
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Perjalanan Dinas & SPPD" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Dinas Berjalan
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {stats.active_count}
                                </span>
                                <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                                    Dalam Proses
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Dinas Selesai (Settled)
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                                    {stats.completed_count}
                                </span>
                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                    Tuntas & SPJ
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Total Uang Muka
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                                    {formatCurrency(stats.total_advance)}
                                </span>
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Advance
                                </span>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Realisasi Biaya
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-xl font-bold text-gray-900 dark:text-gray-100">
                                    {formatCurrency(stats.total_cost)}
                                </span>
                                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Biaya Riil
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
                                    Perjalanan Dinas Saya
                                    <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                        {personalTrips.length}
                                    </span>
                                </button>

                                {canApprove && (
                                    <button
                                        onClick={() => setActiveTab('manager')}
                                        className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-4 text-sm font-medium ${
                                            activeTab === 'manager'
                                                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                    >
                                        Persetujuan Atasan (Manager)
                                        {pendingManagerApprovals.length > 0 && (
                                            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                                                {pendingManagerApprovals.length}
                                            </span>
                                        )}
                                    </button>
                                )}

                                {isHrFinance && (
                                    <button
                                        onClick={() => setActiveTab('finance')}
                                        className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-4 text-sm font-medium ${
                                            activeTab === 'finance'
                                                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                                : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                    >
                                        Persetujuan HR / Finance
                                        {pendingFinanceApprovals.length > 0 && (
                                            <span className="ml-2 rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                                                {pendingFinanceApprovals.length}
                                            </span>
                                        )}
                                    </button>
                                )}
                            </nav>
                        </div>

                        {/* Content Area */}
                        <div className="p-4 sm:p-6">
                            {activeTab === 'my' &&
                                renderTripTable(personalTrips, false)}
                            {activeTab === 'manager' &&
                                renderTripTable(pendingManagerApprovals, true)}
                            {activeTab === 'finance' &&
                                renderTripTable(pendingFinanceApprovals, true)}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
