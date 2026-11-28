import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { CorrectionItem } from '@/types/attendance-correction';
import { Head, Link, router } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    correction: CorrectionItem;
    canAct: boolean;
}

export default function CorrectionShow({ correction, canAct }: Props) {
    const [rejecting, setRejecting] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleApprove = () => {
        if (
            confirm(
                'Apakah Anda yakin ingin menyetujui koreksi absensi ini? Catatan kehadiran karyawan akan diperbarui secara otomatis.',
            )
        ) {
            setIsSubmitting(true);
            router.post(
                route('attendance.corrections.approve', correction.uuid),
                {},
                {
                    onFinish: () => setIsSubmitting(false),
                },
            );
        }
    };

    const handleReject = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectionReason.trim()) return;

        setIsSubmitting(true);
        router.post(
            route('attendance.corrections.reject', correction.uuid),
            {
                rejection_reason: rejectionReason,
            },
            {
                onFinish: () => {
                    setIsSubmitting(false);
                    setRejecting(false);
                },
            },
        );
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        Disetujui
                    </span>
                );
            case 'rejected':
                return (
                    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                        Ditolak
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                        Menunggu Verifikasi
                    </span>
                );
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('attendance.corrections.index')}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                            title="Kembali"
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
                            <h2 className="text-xl font-bold leading-tight text-slate-900">
                                Rincian Koreksi Absensi
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Permohonan #{correction.uuid.substring(0, 8)}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {getStatusBadge(correction.status)}
                    </div>
                </div>
            }
        >
            <Head title={`Koreksi Absensi - ${correction.date}`} />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    {/* Kartu Profil Pemohon & Tanggal */}
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="grid grid-cols-1 gap-4 border-b border-slate-100 pb-6 sm:grid-cols-2 md:grid-cols-4">
                            <div>
                                <span className="block text-xs text-slate-400">
                                    Karyawan
                                </span>
                                <strong className="text-sm font-semibold text-slate-900">
                                    {correction.employee_name}
                                </strong>
                                <span className="block text-xs text-slate-500">
                                    {correction.employee_number}
                                </span>
                            </div>
                            <div>
                                <span className="block text-xs text-slate-400">
                                    Departemen & Jabatan
                                </span>
                                <strong className="text-sm font-semibold text-slate-900">
                                    {correction.department}
                                </strong>
                                <span className="block text-xs text-slate-500">
                                    {correction.position}
                                </span>
                            </div>
                            <div>
                                <span className="block text-xs text-slate-400">
                                    Tanggal Absensi
                                </span>
                                <strong className="text-sm font-semibold text-slate-900">
                                    {correction.date}
                                </strong>
                            </div>
                            <div>
                                <span className="block text-xs text-slate-400">
                                    Bagian Dikoreksi
                                </span>
                                <strong className="text-sm font-semibold text-indigo-700">
                                    {correction.correction_type_label}
                                </strong>
                            </div>
                        </div>

                        {/* Komparasi: Waktu Lama vs Waktu Diajukan */}
                        <div className="pt-6">
                            <h3 className="mb-4 text-sm font-bold text-slate-800">
                                Perbandingan Data Kehadiran
                            </h3>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {/* Kolom Data Lama */}
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                        Data Semula di Sistem
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">
                                                Jam Masuk (Clock In):
                                            </span>
                                            <strong className="font-mono text-slate-800">
                                                {correction.current_clock_in}
                                            </strong>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500">
                                                Jam Pulang (Clock Out):
                                            </span>
                                            <strong className="font-mono text-slate-800">
                                                {correction.current_clock_out}
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                {/* Kolom Data Baru yang Diajukan */}
                                <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4">
                                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-indigo-700">
                                        Data Baru yang Dimohonkan
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-indigo-900">
                                                Jam Masuk yang Diajukan:
                                            </span>
                                            <strong className="font-mono text-base font-bold text-indigo-950">
                                                {correction.requested_clock_in ??
                                                    '-'}
                                            </strong>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-indigo-900">
                                                Jam Pulang yang Diajukan:
                                            </span>
                                            <strong className="font-mono text-base font-bold text-indigo-950">
                                                {correction.requested_clock_out ??
                                                    '-'}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Alasan & Bukti */}
                        <div className="mt-6 space-y-4 border-t border-slate-100 pt-6">
                            <div>
                                <span className="mb-1 block text-xs text-slate-400">
                                    Alasan Permohonan
                                </span>
                                <div className="whitespace-pre-line rounded-lg border border-slate-100 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800">
                                    {correction.reason}
                                </div>
                            </div>

                            {correction.attachment_url && (
                                <div>
                                    <span className="mb-1 block text-xs text-slate-400">
                                        Dokumen Lampiran
                                    </span>
                                    <a
                                        href={correction.attachment_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-600 transition-colors hover:bg-slate-50 hover:text-indigo-800"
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
                                                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                                            />
                                        </svg>
                                        Lihat Berkas Lampiran Bukti
                                    </a>
                                </div>
                            )}

                            {/* Catatan Penolakan jika Ditolak */}
                            {correction.rejection_reason && (
                                <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
                                    <div className="mb-1 text-xs font-semibold text-rose-800">
                                        Alasan Penolakan:
                                    </div>
                                    <p className="text-sm text-rose-900">
                                        {correction.rejection_reason}
                                    </p>
                                    <div className="mt-2 text-xs text-rose-500">
                                        Ditolak oleh{' '}
                                        {correction.approved_by_name} pada{' '}
                                        {correction.approved_at}
                                    </div>
                                </div>
                            )}

                            {/* Informasi Verifikator jika Disetujui */}
                            {correction.status === 'approved' && (
                                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
                                    Disetujui oleh{' '}
                                    <strong>
                                        {correction.approved_by_name}
                                    </strong>{' '}
                                    pada {correction.approved_at}. Catatan
                                    presensi telah disinkronkan.
                                </div>
                            )}
                        </div>

                        {/* Tombol Aksi Verifikator (Manager / HR) */}
                        {canAct && (
                            <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-100 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setRejecting(true)}
                                    disabled={isSubmitting}
                                    className="min-h-[44px] rounded-lg border border-rose-300 bg-white px-5 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                                >
                                    Tolak Permohonan
                                </button>
                                <button
                                    type="button"
                                    onClick={handleApprove}
                                    disabled={isSubmitting}
                                    className="min-h-[44px] rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500"
                                >
                                    {isSubmitting
                                        ? 'Memproses...'
                                        : 'Setujui Koreksi'}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Modal Input Alasan Penolakan */}
                    {rejecting && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                            <form
                                onSubmit={handleReject}
                                className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl"
                            >
                                <h3 className="text-base font-bold text-slate-900">
                                    Alasan Penolakan Koreksi
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Berikan penjelasan mengapa permohonan
                                    koreksi absensi ini tidak dapat disetujui.
                                </p>
                                <textarea
                                    value={rejectionReason}
                                    onChange={(e) =>
                                        setRejectionReason(e.target.value)
                                    }
                                    rows={3}
                                    placeholder="Contoh: Bukti tidak sesuai dengan jadwal penugasan..."
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    required
                                />
                                <div className="flex justify-end gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setRejecting(false)}
                                        className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={
                                            isSubmitting ||
                                            !rejectionReason.trim()
                                        }
                                        className="min-h-[44px] rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
                                    >
                                        {isSubmitting
                                            ? 'Memproses...'
                                            : 'Tolak Koreksi'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
