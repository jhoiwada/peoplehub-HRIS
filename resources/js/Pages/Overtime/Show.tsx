import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { OvertimeShowProps } from '@/types/overtime';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

export default function OvertimeShow({
    overtime,
    canApprove,
}: OvertimeShowProps) {
    const [isRejecting, setIsRejecting] = useState(false);

    const approveForm = useForm({});
    const rejectForm = useForm<{ reason: string }>({
        reason: '',
    });

    const handleApprove = (e: React.FormEvent) => {
        e.preventDefault();
        approveForm.post(route('overtime.approve', overtime.uuid));
    };

    const handleReject = (e: React.FormEvent) => {
        e.preventDefault();
        rejectForm.post(route('overtime.reject', overtime.uuid));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('overtime.index')}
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
                                Rincian Surat Perintah Lembur
                            </h2>
                            <p className="font-mono text-xs text-slate-500">
                                ID: {overtime.uuid}
                            </p>
                        </div>
                    </div>

                    <div>
                        <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                                overtime.status === 'approved'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                                    : overtime.status === 'rejected'
                                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300'
                                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                            }`}
                        >
                            {overtime.status_label}
                        </span>
                    </div>
                </div>
            }
        >
            <Head title={`Rincian Lembur - ${overtime.employee_name}`} />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Employee & Overtime Info Card */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8">
                        <div className="mb-6 border-b border-slate-100 pb-6 dark:border-slate-700">
                            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                        {overtime.employee_name}
                                    </h3>
                                    <p className="text-xs text-slate-500">
                                        NIK:{' '}
                                        <span className="font-mono">
                                            {overtime.employee_number}
                                        </span>{' '}
                                        | {overtime.department} (
                                        {overtime.position})
                                    </p>
                                </div>
                                <div className="text-xs text-slate-500">
                                    Diajukan: {overtime.created_at}
                                </div>
                            </div>
                        </div>

                        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
                            <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/50">
                                <div className="text-xs text-slate-500">
                                    Tanggal Pelaksanaan
                                </div>
                                <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    {overtime.formatted_date}
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-400">
                                    {overtime.is_holiday
                                        ? 'Hari Libur / Akhir Pekan'
                                        : 'Hari Kerja Biasa'}
                                </div>
                            </div>

                            <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/50">
                                <div className="text-xs text-slate-500">
                                    Jam Pelaksanaan
                                </div>
                                <div className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                                    {overtime.start_time} - {overtime.end_time}{' '}
                                    WIB
                                </div>
                            </div>

                            <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/50">
                                <div className="text-xs text-slate-500">
                                    Durasi Riil
                                </div>
                                <div className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                                    {overtime.duration_hours} jam
                                </div>
                                <div className="mt-0.5 text-[11px] text-slate-400">
                                    {overtime.duration_minutes} menit kerja
                                </div>
                            </div>

                            <div className="rounded-lg border border-indigo-100 bg-indigo-50 p-4 dark:border-indigo-900/40 dark:bg-indigo-950/20">
                                <div className="text-xs text-indigo-700 dark:text-indigo-300">
                                    Jam Pengali Depnaker
                                </div>
                                <div className="mt-0.5 font-mono text-xl font-bold text-indigo-800 dark:text-indigo-200">
                                    {overtime.multiplier_hours} jam
                                </div>
                                <div className="mt-0.5 text-[11px] text-indigo-600 dark:text-indigo-400">
                                    Kompensasi: {overtime.compensation_label}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Uraian Tugas Pekerjaan Lembur
                                </h4>
                                <p className="mt-1.5 rounded-lg border border-slate-100 bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900/30 dark:text-slate-300">
                                    {overtime.reason}
                                </p>
                            </div>

                            {overtime.approved_by_name && (
                                <div className="flex justify-between rounded-lg border border-emerald-100 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-200">
                                    <span>
                                        Disetujui oleh:{' '}
                                        <strong>
                                            {overtime.approved_by_name}
                                        </strong>
                                    </span>
                                    <span>Waktu: {overtime.approved_at}</span>
                                </div>
                            )}

                            {overtime.rejection_reason && (
                                <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
                                    <div className="font-semibold">
                                        Alasan Penolakan:
                                    </div>
                                    <div className="mt-1">
                                        {overtime.rejection_reason}
                                    </div>
                                </div>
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
                                    Tentukan persetujuan permohonan lembur ini
                                </p>
                            </div>

                            {!isRejecting ? (
                                <form
                                    onSubmit={handleApprove}
                                    className="flex items-center gap-3"
                                >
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
                                            : 'Setujui Pengajuan Lembur'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setIsRejecting(true)}
                                        className="inline-flex min-h-[44px] items-center rounded-lg px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-950/30"
                                    >
                                        Tolak Pengajuan
                                    </button>
                                </form>
                            ) : (
                                <form
                                    onSubmit={handleReject}
                                    className="space-y-4"
                                >
                                    <div>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                                            Alasan Penolakan Lembur{' '}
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
                                            placeholder="Jelaskan alasan penolakan surat perintah lembur..."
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
                                                : 'Konfirmasi Tolak Lembur'}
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
