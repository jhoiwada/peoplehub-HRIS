import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BusinessTripShowProps } from '@/types/travel';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

export default function BusinessTripShow({
    trip,
    canApproveManager,
    canApproveFinance,
    canSettle,
}: BusinessTripShowProps) {
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showSettleModal, setShowSettleModal] = useState(false);

    const approveManagerForm = useForm({});
    const approveFinanceForm = useForm({});

    const rejectForm = useForm({
        reason: '',
    });

    const settleForm = useForm({
        actual_cost: trip.cash_advance_requested || trip.total_estimated_cost,
        settlement_notes: '',
    });

    const formatCurrency = (val: number | null) => {
        if (val === null || val === undefined) return 'Rp 0';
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
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${colorClasses}`}
            >
                {statusLabel}
            </span>
        );
    };

    const handleApproveManager = () => {
        if (
            confirm(
                'Apakah Anda yakin menyetujui pengajuan perjalanan dinas ini dan meneruskannya ke HR/Finance?',
            )
        ) {
            approveManagerForm.post(
                route('business-trips.approve-manager', trip.uuid),
            );
        }
    };

    const handleApproveFinance = () => {
        if (
            confirm(
                'Apakah Anda yakin menyetujui pencairan anggaran dan menerbitkan Surat Perintah Perjalanan Dinas (SPPD) resmi?',
            )
        ) {
            approveFinanceForm.post(
                route('business-trips.approve-finance', trip.uuid),
            );
        }
    };

    const handleReject = (e: React.FormEvent) => {
        e.preventDefault();
        rejectForm.post(route('business-trips.reject', trip.uuid), {
            onSuccess: () => setShowRejectModal(false),
        });
    };

    const handleSettle = (e: React.FormEvent) => {
        e.preventDefault();
        settleForm.post(route('business-trips.settle', trip.uuid), {
            onSuccess: () => setShowSettleModal(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                                {trip.title}
                            </h2>
                            {renderStatusBadge(
                                trip.status_label,
                                trip.status_color,
                            )}
                        </div>
                        <p className="mt-1 font-mono text-sm text-gray-600 dark:text-gray-400">
                            Nomor SPPD:{' '}
                            {trip.sppd_number ||
                                'Belum Diterbitkan (Menunggu Persetujuan HR/Finance)'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href={route('business-trips.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            &larr; Kembali
                        </Link>

                        {(trip.status === 'approved' ||
                            trip.status === 'settled') && (
                            <a
                                href={route('business-trips.print', trip.uuid)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                            >
                                Cetak SPPD Resmi
                            </a>
                        )}

                        {canApproveManager && (
                            <>
                                <button
                                    onClick={handleApproveManager}
                                    disabled={approveManagerForm.processing}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    Setujui (Atasan Langsung)
                                </button>
                                <button
                                    onClick={() => setShowRejectModal(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
                                >
                                    Tolak Pengajuan
                                </button>
                            </>
                        )}

                        {canApproveFinance && (
                            <>
                                <button
                                    onClick={handleApproveFinance}
                                    disabled={approveFinanceForm.processing}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                                >
                                    Setujui & Terbitkan SPPD (Finance)
                                </button>
                                <button
                                    onClick={() => setShowRejectModal(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
                                >
                                    Tolak Pengajuan
                                </button>
                            </>
                        )}

                        {canSettle && (
                            <button
                                onClick={() => setShowSettleModal(true)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-purple-700"
                            >
                                Pertanggungjawaban Biaya (SPJ)
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`SPPD - ${trip.title}`} />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Rejection Notice if any */}
                    {trip.rejection_reason && (
                        <div className="rounded-r-lg border-l-4 border-rose-500 bg-rose-50 p-4 dark:bg-rose-900/30">
                            <h4 className="text-sm font-bold text-rose-800 dark:text-rose-200">
                                Pengajuan Perjalanan Dinas Ditolak
                            </h4>
                            <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">
                                Alasan: {trip.rejection_reason}
                            </p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Kolom Kiri: Rincian Penugasan & Pelaksana */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Card Pelaksana & Jadwal */}
                            <div className="space-y-6 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                                <h3 className="border-b border-gray-200 pb-3 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                                    Informasi Pelaksana & Penugasan
                                </h3>

                                <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Nama Karyawan
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                                            {trip.employee_name} (
                                            {trip.employee_number})
                                        </span>
                                    </div>

                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Departemen & Jabatan
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                                            {trip.department} &bull;{' '}
                                            {trip.position}
                                        </span>
                                    </div>

                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Cabang Kerja / Entitas
                                        </span>
                                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                                            {trip.branch} ({trip.company_name})
                                        </span>
                                    </div>

                                    <div>
                                        <span className="block text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                                            Moda Transportasi
                                        </span>
                                        <span className="inline-flex items-center rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800 dark:bg-slate-700 dark:text-slate-300">
                                            {trip.transport_label}
                                        </span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm dark:border-indigo-800 dark:bg-indigo-900/20 sm:grid-cols-3">
                                    <div>
                                        <span className="block text-xs font-semibold uppercase text-indigo-700 dark:text-indigo-300">
                                            Rute Perjalanan
                                        </span>
                                        <span className="font-bold text-gray-900 dark:text-gray-100">
                                            {trip.origin} &rarr;{' '}
                                            {trip.destination}
                                        </span>
                                    </div>

                                    <div>
                                        <span className="block text-xs font-semibold uppercase text-indigo-700 dark:text-indigo-300">
                                            Periode Dinas
                                        </span>
                                        <span className="font-bold text-gray-900 dark:text-gray-100">
                                            {trip.formatted_departure_date} s/d{' '}
                                            {trip.formatted_return_date}
                                        </span>
                                    </div>

                                    <div>
                                        <span className="block text-xs font-semibold uppercase text-indigo-700 dark:text-indigo-300">
                                            Total Durasi
                                        </span>
                                        <span className="font-bold text-gray-900 dark:text-gray-100">
                                            {trip.total_days} Hari Kalender
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                        Maksud & Agenda Penugasan
                                    </h4>
                                    <div className="whitespace-pre-line rounded-lg bg-gray-50 p-4 text-sm leading-relaxed text-gray-800 dark:bg-gray-900 dark:text-gray-200">
                                        {trip.purpose}
                                    </div>
                                </div>
                            </div>

                            {/* Riwayat Alur Persetujuan */}
                            <div className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                                <h3 className="border-b border-gray-200 pb-3 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                                    Jejak Alur Persetujuan & Penerbitan
                                </h3>

                                <div className="space-y-4 text-sm">
                                    <div className="flex items-start gap-3">
                                        <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                                            1
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                                Pengajuan Oleh Karyawan
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Diajukan pada {trip.created_at}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <div
                                            className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                                trip.manager_approved_at
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : trip.status === 'rejected'
                                                      ? 'bg-rose-100 text-rose-700'
                                                      : 'bg-amber-100 text-amber-700'
                                            }`}
                                        >
                                            2
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                                Verifikasi Atasan Langsung
                                                (Manager)
                                            </p>
                                            {trip.manager_approved_at ? (
                                                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                    Disetujui oleh{' '}
                                                    {
                                                        trip.manager_approved_by_name
                                                    }{' '}
                                                    ({trip.manager_approved_at})
                                                </p>
                                            ) : (
                                                <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                                                    Menunggu persetujuan atasan
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <div
                                            className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                                trip.finance_approved_at
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : trip.status ===
                                                            'approved' ||
                                                        trip.status ===
                                                            'settled'
                                                      ? 'bg-emerald-100 text-emerald-700'
                                                      : 'bg-gray-100 text-gray-500'
                                            }`}
                                        >
                                            3
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                                Penerbitan SPPD & Anggaran (HR /
                                                Finance)
                                            </p>
                                            {trip.finance_approved_at ? (
                                                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                    Diterbitkan oleh{' '}
                                                    {
                                                        trip.finance_approved_by_name
                                                    }{' '}
                                                    ({trip.finance_approved_at})
                                                </p>
                                            ) : (
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {trip.status ===
                                                    'pending_hr_finance'
                                                        ? 'Menunggu verifikasi HR/Finance'
                                                        : 'Tahap verifikasi anggaran'}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {trip.settled_at && (
                                        <div className="flex items-start gap-3">
                                            <div className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-xs font-bold text-purple-700">
                                                4
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-gray-100">
                                                    Penyelesaian
                                                    Pertanggungjawaban Biaya
                                                    (SPJ Selesai)
                                                </p>
                                                <p className="text-xs font-medium text-purple-600 dark:text-purple-400">
                                                    Diselesaikan pada{' '}
                                                    {trip.settled_at}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan: Rincian Anggaran & Pertanggungjawaban */}
                        <div className="space-y-6">
                            {/* Card Anggaran */}
                            <div className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                                <h3 className="border-b border-gray-200 pb-3 text-base font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                                    Rincian Anggaran & Uang Muka
                                </h3>

                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                                        <span>
                                            Per Diem ({trip.total_days} hari @{' '}
                                            {formatCurrency(
                                                trip.per_diem_daily_rate,
                                            )}
                                            )
                                        </span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">
                                            {formatCurrency(
                                                trip.per_diem_total,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                                        <span>Estimasi Transportasi</span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">
                                            {formatCurrency(
                                                trip.estimated_transport_cost,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                                        <span>Estimasi Akomodasi</span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">
                                            {formatCurrency(
                                                trip.estimated_accommodation_cost,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                                        <span>Biaya Lain-lain</span>
                                        <span className="font-medium text-gray-900 dark:text-gray-100">
                                            {formatCurrency(
                                                trip.estimated_other_cost,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-gray-200 pt-3 font-bold dark:border-gray-700">
                                        <span className="text-gray-900 dark:text-gray-100">
                                            Total Estimasi Anggaran
                                        </span>
                                        <span className="text-indigo-600 dark:text-indigo-400">
                                            {formatCurrency(
                                                trip.total_estimated_cost,
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50 p-3 dark:border-indigo-800 dark:bg-indigo-900/30">
                                        <span className="text-xs font-semibold uppercase text-indigo-900 dark:text-indigo-200">
                                            Uang Muka Diminta
                                        </span>
                                        <span className="text-base font-bold text-indigo-700 dark:text-indigo-300">
                                            {formatCurrency(
                                                trip.cash_advance_requested,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Card Penyelesaian Biaya (Jika sudah selesai dinas) */}
                            {trip.status === 'settled' && (
                                <div className="space-y-4 rounded-xl border border-purple-200 bg-white p-6 shadow-sm dark:border-purple-800 dark:bg-gray-800">
                                    <h3 className="flex items-center justify-between border-b border-purple-100 pb-3 text-base font-bold text-purple-900 dark:border-purple-800 dark:text-purple-200">
                                        <span>
                                            Realisasi Pertanggungjawaban (SPJ)
                                        </span>
                                        <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-800 dark:bg-purple-900/50 dark:text-purple-300">
                                            Tuntas
                                        </span>
                                    </h3>

                                    <div className="space-y-3 text-sm">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-600 dark:text-gray-400">
                                                Total Biaya Riil (Actual Cost)
                                            </span>
                                            <span className="font-bold text-gray-900 dark:text-gray-100">
                                                {formatCurrency(
                                                    trip.actual_cost,
                                                )}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-600 dark:text-gray-400">
                                                Uang Muka Awal
                                            </span>
                                            <span className="font-medium text-gray-700 dark:text-gray-300">
                                                {formatCurrency(
                                                    trip.cash_advance_requested,
                                                )}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-purple-100 pt-3 dark:border-purple-800">
                                            <span className="font-semibold text-gray-800 dark:text-gray-200">
                                                {trip.balance_difference !==
                                                    null &&
                                                trip.balance_difference >= 0
                                                    ? 'Klaim Penggantian Kurang Bayar:'
                                                    : 'Pengembalian Sisa Uang Muka:'}
                                            </span>
                                            <span
                                                className={`font-bold ${
                                                    trip.balance_difference !==
                                                        null &&
                                                    trip.balance_difference > 0
                                                        ? 'text-rose-600 dark:text-rose-400'
                                                        : 'text-emerald-600 dark:text-emerald-400'
                                                }`}
                                            >
                                                {formatCurrency(
                                                    Math.abs(
                                                        trip.balance_difference ||
                                                            0,
                                                    ),
                                                )}
                                            </span>
                                        </div>

                                        {trip.settlement_notes && (
                                            <div className="mt-2 rounded-lg bg-gray-50 p-3 text-xs text-gray-600 dark:bg-gray-900 dark:text-gray-400">
                                                <span className="mb-1 block font-semibold">
                                                    Catatan SPJ:
                                                </span>
                                                {trip.settlement_notes}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Tolak Pengajuan */}
            {showRejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                            Tolak Pengajuan Perjalanan Dinas
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Tuliskan alasan penolakan secara jelas agar dapat
                            dipahami oleh karyawan.
                        </p>

                        <form onSubmit={handleReject} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Alasan Penolakan{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={rejectForm.data.reason}
                                    onChange={(e) =>
                                        rejectForm.setData(
                                            'reason',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Jadwal bertabrakan dengan agenda rapat pemegang saham, harap sesuaikan tanggal."
                                    className="w-full rounded-md border-gray-300 text-sm focus:border-rose-500 focus:ring-rose-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                                    required
                                />
                                {rejectForm.errors.reason && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {rejectForm.errors.reason}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowRejectModal(false)}
                                    className="min-h-[44px] rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={rejectForm.processing}
                                    className="min-h-[44px] rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                                >
                                    {rejectForm.processing
                                        ? 'Menyimpan...'
                                        : 'Konfirmasi Tolak'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Pertanggungjawaban Biaya (Settlement) */}
            {showSettleModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                            Penyelesaian Biaya Dinas (SPJ)
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Masukkan total pengeluaran riil selama dinas
                            berdasarkan bukti kuitansi resmi.
                        </p>

                        <form onSubmit={handleSettle} className="space-y-4">
                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Total Biaya Riil (Actual Cost){' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <div className="relative rounded-md shadow-sm">
                                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                        <span className="text-gray-500 sm:text-sm">
                                            Rp
                                        </span>
                                    </div>
                                    <input
                                        type="number"
                                        min="0"
                                        step="1000"
                                        value={settleForm.data.actual_cost}
                                        onChange={(e) =>
                                            settleForm.setData(
                                                'actual_cost',
                                                Number(e.target.value),
                                            )
                                        }
                                        className="w-full rounded-md border-gray-300 pl-10 text-sm font-semibold focus:border-purple-500 focus:ring-purple-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                        required
                                    />
                                </div>
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Uang muka awal yang diterima:{' '}
                                    <span className="font-semibold">
                                        {formatCurrency(
                                            trip.cash_advance_requested,
                                        )}
                                    </span>
                                </p>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Catatan Pertanggungjawaban / SPJ
                                </label>
                                <textarea
                                    rows={3}
                                    value={settleForm.data.settlement_notes}
                                    onChange={(e) =>
                                        settleForm.setData(
                                            'settlement_notes',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Rincian tambahan mengenai selisih biaya, lampiran kuitansi, atau tiket..."
                                    className="w-full rounded-md border-gray-300 text-sm focus:border-purple-500 focus:ring-purple-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
                                />
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowSettleModal(false)}
                                    className="min-h-[44px] rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={settleForm.processing}
                                    className="min-h-[44px] rounded-lg bg-purple-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-purple-700 disabled:opacity-50"
                                >
                                    {settleForm.processing
                                        ? 'Menyimpan...'
                                        : 'Simpan SPJ'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
