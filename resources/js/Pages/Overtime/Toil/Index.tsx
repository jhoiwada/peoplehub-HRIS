import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    ToilApprovalItem,
    ToilDurationType,
    ToilPageProps,
} from '@/types/toil';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

export default function ToilIndex({
    balance,
    ledgers,
    personalRequests,
    pendingApprovals,
    canApprove,
}: ToilPageProps) {
    const [activeTab, setActiveTab] = useState<
        'requests' | 'ledgers' | 'approvals'
    >('requests');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [rejectingItem, setRejectingItem] = useState<ToilApprovalItem | null>(
        null,
    );

    // Form Pengajuan TOIL
    const { data, setData, post, processing, errors, reset } = useForm({
        date: new Date().toISOString().split('T')[0],
        duration_type: 'full_day' as ToilDurationType,
        hours_requested: 8.0,
        start_time: '',
        end_time: '',
        reason: '',
    });

    // Form Penolakan Pengajuan
    const rejectForm = useForm({
        reason: '',
    });

    const handleDurationTypeChange = (type: ToilDurationType) => {
        setData((prev) => {
            let nextHours = prev.hours_requested;
            if (type === 'full_day') nextHours = 8.0;
            if (type === 'half_day') nextHours = 4.0;
            if (
                type === 'custom_hours' &&
                (nextHours === 8.0 || nextHours === 4.0)
            )
                nextHours = 2.0;

            return {
                ...prev,
                duration_type: type,
                hours_requested: nextHours,
            };
        });
    };

    const submitRequest = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('overtime.toil.store'), {
            onSuccess: () => {
                setIsCreateModalOpen(false);
                reset();
            },
        });
    };

    const handleApprove = (uuid: string) => {
        if (
            confirm(
                'Apakah Anda yakin ingin menyetujui permohonan istirahat pengganti ini? Saldo TOIL karyawan akan otomatis dipotong.',
            )
        ) {
            post(route('overtime.toil.approve', uuid));
        }
    };

    const handleRejectSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectingItem) return;

        rejectForm.post(route('overtime.toil.reject', rejectingItem.uuid), {
            onSuccess: () => {
                setRejectingItem(null);
                rejectForm.reset();
            },
        });
    };

    const hoursNeeded =
        data.duration_type === 'full_day'
            ? 8.0
            : data.duration_type === 'half_day'
              ? 4.0
              : Number(data.hours_requested) || 0;

    const remainingAfterRequest = balance.balance_hours - hoursNeeded;
    const isInsufficientBalance = remainingAfterRequest < 0;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10 dark:bg-indigo-900/30 dark:text-indigo-300">
                                ATT-06: Manajemen Lembur & TOIL
                            </span>
                        </div>
                        <h2 className="mt-1 text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Kompensasi Waktu Istirahat (TOIL)
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Time-Off in Lieu: hak istirahat pengganti dari
                            akumulasi lembur dengan batas waktu kedaluwarsa
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={route('overtime.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            Lembur Reguler (SPL)
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsCreateModalOpen(true)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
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
                                    d="M12 4v16m8-8H4"
                                />
                            </svg>
                            Ajukan Istirahat Pengganti
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Kompensasi Istirahat TOIL" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan Saldo Metrik */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50/70 to-white p-5 shadow-sm dark:border-indigo-900/40 dark:from-indigo-950/20 dark:to-slate-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                                    Saldo Jam Aktif
                                </span>
                                <span className="rounded-full bg-indigo-100 p-2 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                </span>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                                    {balance.balance_hours}
                                </span>
                                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    jam
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Setara ~{balance.estimated_days} hari kerja
                                normal (basis 8 jam/hari)
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                    Total Hak Diperoleh
                                </span>
                                <span className="rounded-full bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                        />
                                    </svg>
                                </span>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                                    {balance.total_earned_hours}
                                </span>
                                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    jam
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Akrual kumulatif dari persetujuan lembur
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                    Telah Digunakan
                                </span>
                                <span className="rounded-full bg-amber-100 p-2 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                        />
                                    </svg>
                                </span>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                                    {balance.total_used_hours}
                                </span>
                                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    jam
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Total jam istirahat pengganti yang telah
                                disetujui
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                    Kedaluwarsa
                                </span>
                                <span className="rounded-full bg-rose-100 p-2 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                        />
                                    </svg>
                                </span>
                            </div>
                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                                    {balance.total_expired_hours}
                                </span>
                                <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                    jam
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Melewati batas masa berlaku 90 hari
                            </p>
                        </div>
                    </div>

                    {/* Navigasi Tab */}
                    <div className="border-b border-slate-200 dark:border-slate-700">
                        <nav className="flex space-x-6" aria-label="Tabs">
                            <button
                                type="button"
                                onClick={() => setActiveTab('requests')}
                                className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-3 text-sm font-medium transition ${
                                    activeTab === 'requests'
                                        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                                }`}
                            >
                                Permohonan Istirahat Saya
                                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                    {personalRequests.length}
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('ledgers')}
                                className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-3 text-sm font-medium transition ${
                                    activeTab === 'ledgers'
                                        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                                }`}
                            >
                                Buku Kas Mutasi Saldo
                                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                    {ledgers.length}
                                </span>
                            </button>

                            {canApprove && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('approvals')}
                                    className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-3 text-sm font-medium transition ${
                                        activeTab === 'approvals'
                                            ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                                    }`}
                                >
                                    Menunggu Persetujuan Atasan
                                    {pendingApprovals.length > 0 && (
                                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                                            {pendingApprovals.length}
                                        </span>
                                    )}
                                </button>
                            )}
                        </nav>
                    </div>

                    {/* Tab 1: Daftar Permohonan Pribadi */}
                    {activeTab === 'requests' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {personalRequests.length === 0 ? (
                                <div className="p-12 text-center">
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700">
                                        <svg
                                            className="h-6 w-6 text-slate-400"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                            />
                                        </svg>
                                    </div>
                                    <h3 className="mt-3 text-sm font-medium text-slate-900 dark:text-slate-100">
                                        Belum Ada Pengajuan Istirahat Pengganti
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                        Anda belum pernah mengajukan pemakaian
                                        saldo TOIL untuk beristirahat.
                                    </p>
                                    <div className="mt-4">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setIsCreateModalOpen(true)
                                            }
                                            className="inline-flex min-h-[44px] items-center rounded-md bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
                                        >
                                            Ajukan Istirahat Sekarang
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-700">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-700/50 dark:text-slate-400">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Tanggal Istirahat
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Tipe Durasi
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Jam Digunakan
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Alasan
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Status
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Keterangan / Verifikator
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                            {personalRequests.map((req) => (
                                                <tr
                                                    key={req.uuid}
                                                    className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                                                        {req.formatted_date}
                                                        {req.start_time &&
                                                            req.end_time && (
                                                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                                                    {
                                                                        req.start_time
                                                                    }{' '}
                                                                    -{' '}
                                                                    {
                                                                        req.end_time
                                                                    }
                                                                </div>
                                                            )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {req.duration_label}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900 dark:text-slate-100">
                                                        {req.hours_requested}{' '}
                                                        jam
                                                    </td>
                                                    <td className="max-w-xs truncate px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {req.reason}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <span
                                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                                req.status ===
                                                                'approved'
                                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                                                                    : req.status ===
                                                                        'rejected'
                                                                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300'
                                                                      : req.status ===
                                                                          'cancelled'
                                                                        ? 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300'
                                                                        : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                                                            }`}
                                                        >
                                                            {req.status_label}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                                                        {req.status ===
                                                            'approved' &&
                                                            req.approved_by_name && (
                                                                <div>
                                                                    Disetujui
                                                                    oleh:{' '}
                                                                    {
                                                                        req.approved_by_name
                                                                    }{' '}
                                                                    (
                                                                    {
                                                                        req.approved_at
                                                                    }
                                                                    )
                                                                </div>
                                                            )}
                                                        {req.status ===
                                                            'rejected' &&
                                                            req.rejection_reason && (
                                                                <div className="font-medium text-rose-600 dark:text-rose-400">
                                                                    Alasan:{' '}
                                                                    {
                                                                        req.rejection_reason
                                                                    }
                                                                </div>
                                                            )}
                                                        {req.status ===
                                                            'pending' && (
                                                            <span className="italic text-slate-400">
                                                                Menunggu review
                                                                atasan
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 2: Buku Kas Mutasi Saldo TOIL (Ledger) */}
                    {activeTab === 'ledgers' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {ledgers.length === 0 ? (
                                <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                                    Belum ada transaksi mutasi saldo TOIL yang
                                    tercatat.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-700">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-700/50 dark:text-slate-400">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Tanggal Efektif
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Tipe Mutasi
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Kredit / Debit Jam
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Sisa Saldo Setelahnya
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Masa Kedaluwarsa
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Catatan
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                            {ledgers.map((item) => (
                                                <tr
                                                    key={item.uuid}
                                                    className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                                                        {
                                                            item.formatted_effective_date
                                                        }
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <span
                                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                                item.type ===
                                                                'credit'
                                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                                                                    : item.type ===
                                                                        'debit'
                                                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                                                                      : item.type ===
                                                                          'expired'
                                                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300'
                                                                        : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300'
                                                            }`}
                                                        >
                                                            {item.type_label}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 font-semibold">
                                                        {item.type ===
                                                        'credit' ? (
                                                            <span className="text-emerald-600 dark:text-emerald-400">
                                                                +{item.hours}{' '}
                                                                jam
                                                            </span>
                                                        ) : (
                                                            <span className="text-rose-600 dark:text-rose-400">
                                                                -{item.hours}{' '}
                                                                jam
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                                                        {item.balance_after} jam
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                                                        {item.formatted_expires_at ? (
                                                            <span className="font-medium text-amber-700 dark:text-amber-400">
                                                                Berlaku s/d{' '}
                                                                {
                                                                    item.formatted_expires_at
                                                                }
                                                            </span>
                                                        ) : (
                                                            '-'
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-300">
                                                        {item.notes || '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 3: Menunggu Persetujuan Atasan (Approvals) */}
                    {canApprove && activeTab === 'approvals' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {pendingApprovals.length === 0 ? (
                                <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                                    Tidak ada permohonan istirahat pengganti
                                    yang menunggu persetujuan Anda saat ini.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-700">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-700/50 dark:text-slate-400">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Karyawan
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Tanggal Istirahat
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Durasi Diminta
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Alasan
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Aksi Persetujuan
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                            {pendingApprovals.map((item) => (
                                                <tr
                                                    key={item.uuid}
                                                    className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                            {item.employee_name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            {
                                                                item.employee_number
                                                            }{' '}
                                                            - {item.department}{' '}
                                                            ({item.position})
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900 dark:text-slate-100">
                                                        {item.formatted_date}
                                                        {item.start_time &&
                                                            item.end_time && (
                                                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                                                    {
                                                                        item.start_time
                                                                    }{' '}
                                                                    -{' '}
                                                                    {
                                                                        item.end_time
                                                                    }
                                                                </div>
                                                            )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                            {
                                                                item.hours_requested
                                                            }{' '}
                                                            jam
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            {
                                                                item.duration_label
                                                            }
                                                        </div>
                                                    </td>
                                                    <td className="max-w-xs truncate px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {item.reason}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleApprove(
                                                                        item.uuid,
                                                                    )
                                                                }
                                                                className="inline-flex min-h-[38px] items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                                            >
                                                                Setujui
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setRejectingItem(
                                                                        item,
                                                                    );
                                                                    rejectForm.setData(
                                                                        'reason',
                                                                        '',
                                                                    );
                                                                }}
                                                                className="inline-flex min-h-[38px] items-center rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 dark:border-rose-700 dark:bg-slate-800 dark:text-rose-400 dark:hover:bg-rose-950/30"
                                                            >
                                                                Tolak
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Tambah Permohonan Istirahat Pengganti (TOIL) */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-700">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Permohonan Istirahat Pengganti (TOIL)
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Gunakan saldo jam kerja lembur yang telah
                                    dikonversi ke hak istirahat
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsCreateModalOpen(false)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
                            >
                                <svg
                                    className="h-5 w-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <form
                            onSubmit={submitRequest}
                            className="mt-5 space-y-4"
                        >
                            {/* Kotak Info Saldo */}
                            <div className="rounded-lg border border-indigo-100 bg-indigo-50/70 p-3.5 dark:border-indigo-900/40 dark:bg-indigo-950/30">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-indigo-900 dark:text-indigo-300">
                                        Saldo Tersedia Saat Ini:
                                    </span>
                                    <span className="text-sm font-bold text-indigo-700 dark:text-indigo-200">
                                        {balance.balance_hours} Jam
                                    </span>
                                </div>
                                <div className="mt-2 flex items-center justify-between border-t border-indigo-200/50 pt-2 text-xs dark:border-indigo-800/50">
                                    <span className="text-slate-600 dark:text-slate-400">
                                        Jam Diminta: {hoursNeeded} Jam
                                    </span>
                                    <span
                                        className={`font-semibold ${
                                            isInsufficientBalance
                                                ? 'text-rose-600 dark:text-rose-400'
                                                : 'text-emerald-700 dark:text-emerald-300'
                                        }`}
                                    >
                                        Estimasi Sisa: {remainingAfterRequest}{' '}
                                        Jam
                                    </span>
                                </div>
                                {isInsufficientBalance && (
                                    <p className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                                        Peringatan: Saldo tidak mencukupi untuk
                                        durasi ini.
                                    </p>
                                )}
                            </div>

                            {/* Tanggal Istirahat */}
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Tanggal Istirahat Kerja{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.date}
                                    onChange={(e) =>
                                        setData('date', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                />
                                {errors.date && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.date}
                                    </p>
                                )}
                            </div>

                            {/* Jenis Durasi */}
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Pilihan Durasi Istirahat{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <div className="mt-1.5 grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDurationTypeChange('full_day')
                                        }
                                        className={`min-h-[44px] rounded-lg border p-2.5 text-center text-xs font-semibold transition ${
                                            data.duration_type === 'full_day'
                                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-900/40 dark:text-indigo-300'
                                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200'
                                        }`}
                                    >
                                        1 Hari Penuh
                                        <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                                            8 Jam
                                        </div>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDurationTypeChange('half_day')
                                        }
                                        className={`min-h-[44px] rounded-lg border p-2.5 text-center text-xs font-semibold transition ${
                                            data.duration_type === 'half_day'
                                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-900/40 dark:text-indigo-300'
                                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200'
                                        }`}
                                    >
                                        Setengah Hari
                                        <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                                            4 Jam
                                        </div>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDurationTypeChange(
                                                'custom_hours',
                                            )
                                        }
                                        className={`min-h-[44px] rounded-lg border p-2.5 text-center text-xs font-semibold transition ${
                                            data.duration_type ===
                                            'custom_hours'
                                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-900/40 dark:text-indigo-300'
                                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200'
                                        }`}
                                    >
                                        Custom Jam
                                        <div className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                                            Input Jam
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Form Input Custom Jam & Jam Mulai-Selesai */}
                            {data.duration_type === 'custom_hours' && (
                                <div className="grid grid-cols-3 gap-2">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Jumlah Jam
                                        </label>
                                        <input
                                            type="number"
                                            step="0.5"
                                            min="0.5"
                                            max="24"
                                            value={data.hours_requested}
                                            onChange={(e) =>
                                                setData(
                                                    'hours_requested',
                                                    parseFloat(
                                                        e.target.value,
                                                    ) || 0,
                                                )
                                            }
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Mulai
                                        </label>
                                        <input
                                            type="time"
                                            value={data.start_time}
                                            onChange={(e) =>
                                                setData(
                                                    'start_time',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Selesai
                                        </label>
                                        <input
                                            type="time"
                                            value={data.end_time}
                                            onChange={(e) =>
                                                setData(
                                                    'end_time',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Alasan Permohonan */}
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Alasan Permohonan Istirahat{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={data.reason}
                                    onChange={(e) =>
                                        setData('reason', e.target.value)
                                    }
                                    placeholder="Contoh: Mengambil waktu istirahat kompensasi setelah lembur rilis sistem akhir pekan..."
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                />
                                {errors.reason && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.reason}
                                    </p>
                                )}
                            </div>

                            {/* Tombol Aksi Modal */}
                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateModalOpen(false)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={
                                        processing || isInsufficientBalance
                                    }
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Kirim Permohonan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Penolakan */}
            {rejectingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                            Tolak Permohonan Istirahat
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Permohonan {rejectingItem.employee_name} (
                            {rejectingItem.hours_requested} jam pada{' '}
                            {rejectingItem.formatted_date})
                        </p>

                        <form
                            onSubmit={handleRejectSubmit}
                            className="mt-4 space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Alasan Penolakan{' '}
                                    <span className="text-rose-500">*</span>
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
                                    placeholder="Jelaskan alasan penolakan permohonan istirahat..."
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                />
                                {rejectForm.errors.reason && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {rejectForm.errors.reason}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setRejectingItem(null)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={rejectForm.processing}
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
                                >
                                    {rejectForm.processing
                                        ? 'Menyimpan...'
                                        : 'Tolak Permohonan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
