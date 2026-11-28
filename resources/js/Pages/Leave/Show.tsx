import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ApprovalActionItem, LeaveShowProps } from '@/types/leave';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

export default function LeaveShow({
    leaveRequest,
    canApprove,
}: LeaveShowProps) {
    const [isRejecting, setIsRejecting] = useState(false);

    const approveForm = useForm<{ comments: string }>({
        comments: '',
    });

    const rejectForm = useForm<{ reason: string }>({
        reason: '',
    });

    const handleApprove = (e: React.FormEvent) => {
        e.preventDefault();
        approveForm.post(route('leave.approve', leaveRequest.uuid));
    };

    const handleReject = (e: React.FormEvent) => {
        e.preventDefault();
        rejectForm.post(route('leave.reject', leaveRequest.uuid));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('leave.index')}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-700 dark:hover:text-slate-200"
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
                                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                />
                            </svg>
                        </Link>
                        <div>
                            <h2 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                                Rincian Pengajuan Cuti
                            </h2>
                            <p className="font-mono text-xs text-slate-500">
                                ID: {leaveRequest.uuid}
                            </p>
                        </div>
                    </div>

                    <div>
                        <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                                leaveRequest.status === 'approved'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                                    : leaveRequest.status ===
                                        'approved_by_manager'
                                      ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300'
                                      : leaveRequest.status === 'rejected'
                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300'
                                        : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                            }`}
                        >
                            {leaveRequest.status_label}
                        </span>
                    </div>
                </div>
            }
        >
            <Head title={`Rincian Cuti - ${leaveRequest.employee_name}`} />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Employee & Leave Details Card */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8">
                        <div className="mb-6 border-b border-slate-100 pb-6 dark:border-slate-700">
                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                        {leaveRequest.employee_name}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        NIK:{' '}
                                        <span className="font-mono">
                                            {leaveRequest.employee_number}
                                        </span>{' '}
                                        | {leaveRequest.department} (
                                        {leaveRequest.position})
                                    </p>
                                </div>
                                <div className="text-xs text-slate-500">
                                    Diajukan: {leaveRequest.created_at}
                                </div>
                            </div>
                        </div>

                        <div className="mb-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
                            <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/50">
                                <div className="text-xs text-slate-500">
                                    Jenis Cuti
                                </div>
                                <div className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                                    {leaveRequest.leave_type_name}
                                </div>
                            </div>

                            <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/50">
                                <div className="text-xs text-slate-500">
                                    Rentang Tanggal
                                </div>
                                <div className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    {leaveRequest.formatted_period}
                                </div>
                            </div>

                            <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4 dark:border-indigo-900/40 dark:bg-indigo-950/20">
                                <div className="text-xs text-indigo-700 dark:text-indigo-300">
                                    Total Durasi
                                </div>
                                <div className="mt-0.5 text-xl font-bold text-indigo-800 dark:text-indigo-200">
                                    {leaveRequest.total_days} hari kerja
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Alasan Permohonan
                                </h4>
                                <p className="mt-1.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900/30 dark:text-slate-300">
                                    {leaveRequest.reason}
                                </p>
                            </div>

                            {leaveRequest.attachment_url && (
                                <div>
                                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Dokumen Lampiran
                                    </h4>
                                    <div className="mt-1.5">
                                        <a
                                            href={leaveRequest.attachment_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold transition hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200"
                                        >
                                            <svg
                                                className="mr-1.5 h-4 w-4 text-indigo-600"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                />
                                            </svg>
                                            Buka Berkas Lampiran Pendukung
                                        </a>
                                    </div>
                                </div>
                            )}

                            {leaveRequest.rejection_reason && (
                                <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
                                    <div className="font-semibold">
                                        Alasan Penolakan:
                                    </div>
                                    <div className="mt-1">
                                        {leaveRequest.rejection_reason}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Multi-stage Approval Timeline */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8">
                        <h3 className="mb-6 text-base font-semibold text-slate-900 dark:text-slate-100">
                            Linimasa Riwayat Persetujuan
                        </h3>

                        <div className="relative space-y-6 border-l-2 border-slate-200 pl-6 dark:border-slate-700">
                            {leaveRequest.approval_actions.map(
                                (act: ApprovalActionItem) => (
                                    <div key={act.id} className="relative">
                                        <div
                                            className={`absolute -left-[31px] top-0.5 h-4 w-4 rounded-full border-2 border-white dark:border-slate-800 ${
                                                act.action === 'approved'
                                                    ? 'bg-emerald-600'
                                                    : act.action === 'rejected'
                                                      ? 'bg-rose-600'
                                                      : 'bg-indigo-600'
                                            }`}
                                        />
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                                    {act.action_label}
                                                </span>
                                                <span className="text-xs text-slate-400">
                                                    oleh {act.user_name}
                                                </span>
                                                <span className="font-mono text-[11px] text-slate-400">
                                                    ({act.created_at})
                                                </span>
                                            </div>
                                            {act.comments && (
                                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                                                    {act.comments}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    {/* Approval Action Form (Visible to Manager / HR Admin) */}
                    {canApprove && (
                        <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8">
                            <div>
                                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                                    Tindakan Persetujuan Atasan / HR
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Tentukan keputusan untuk permohonan cuti ini
                                </p>
                            </div>

                            {!isRejecting ? (
                                <form
                                    onSubmit={handleApprove}
                                    className="space-y-4"
                                >
                                    <div>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                            Catatan Persetujuan (Opsional)
                                        </label>
                                        <input
                                            type="text"
                                            value={approveForm.data.comments}
                                            onChange={(e) =>
                                                approveForm.setData(
                                                    'comments',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: Disetujui, pekerjaan didelegasikan ke rekan tim."
                                            className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                        />
                                    </div>

                                    <div className="flex items-center gap-3 pt-2">
                                        <button
                                            type="submit"
                                            disabled={approveForm.processing}
                                            className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                        >
                                            <svg
                                                className="mr-1.5 h-4 w-4"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth="2"
                                                    d="M5 13l4 4L19 7"
                                                />
                                            </svg>
                                            {approveForm.processing
                                                ? 'Menyimpan...'
                                                : 'Setujui Permohonan Cuti'}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setIsRejecting(true)}
                                            className="inline-flex min-h-[44px] items-center rounded-lg px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                        >
                                            Tolak Pengajuan
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <form
                                    onSubmit={handleReject}
                                    className="space-y-4"
                                >
                                    <div>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                                            Alasan Penolakan{' '}
                                            <span className="text-rose-500">
                                                * (Wajib diisi)
                                            </span>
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
                                            placeholder="Jelaskan alasan penolakan secara jelas kepada karyawan..."
                                            className="w-full rounded-lg border-rose-300 text-sm focus:border-rose-500 focus:ring-rose-500"
                                        />
                                        {rejectForm.errors.reason && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {rejectForm.errors.reason}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-3 pt-2">
                                        <button
                                            type="submit"
                                            disabled={rejectForm.processing}
                                            className="inline-flex min-h-[44px] items-center rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
                                        >
                                            {rejectForm.processing
                                                ? 'Menyimpan...'
                                                : 'Konfirmasi Tolak Permohonan'}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setIsRejecting(false)
                                            }
                                            className="min-h-[44px] rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                                        >
                                            Batal
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
