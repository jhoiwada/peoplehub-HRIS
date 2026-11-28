import Modal from '@/Components/Modal';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { DisciplinaryDetail } from '@/types/discipline';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface DisciplineShowProps {
    warning: DisciplinaryDetail;
    canManage: boolean;
    isOwner: boolean;
}

export default function DisciplineShow({
    warning,
    canManage,
    isOwner,
}: DisciplineShowProps) {
    const [showAcknowledgeModal, setShowAcknowledgeModal] = useState(false);
    const [showRevokeModal, setShowRevokeModal] = useState(false);

    // Form Konfirmasi Tanda Terima
    const ackForm = useForm({
        employee_notes: '',
    });

    // Form Pencabutan Surat
    const revokeForm = useForm({
        revocation_reason: '',
    });

    const handleAcknowledgeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        ackForm.post(route('discipline.acknowledge', warning.uuid), {
            onSuccess: () => setShowAcknowledgeModal(false),
        });
    };

    const handleRevokeSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        revokeForm.post(route('discipline.revoke', warning.uuid), {
            onSuccess: () => setShowRevokeModal(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-bold text-gray-500 dark:text-gray-400">
                                {warning.warning_letter_number}
                            </span>
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    warning.warning_level_variant === 'danger'
                                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                }`}
                            >
                                {warning.warning_level_label}
                            </span>
                        </div>
                        <h2 className="mt-1 text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            {warning.subject}
                        </h2>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={route('discipline.print', warning.uuid)}
                            target="_blank"
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Cetak Surat Resmi
                        </Link>
                        <Link
                            href={route('discipline.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Kembali
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Rincian ${warning.warning_letter_number}`} />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Status Banner jika Dicabut */}
                    {warning.status === 'revoked' && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-900/50 dark:bg-rose-950/20">
                            <h3 className="text-sm font-bold text-rose-800 dark:text-rose-200">
                                Surat Peringatan Telah Dicabut / Dibatalkan
                            </h3>
                            <p className="mt-1 text-xs text-rose-700 dark:text-rose-300">
                                Dibatalkan pada {warning.revoked_at}. Alasan: "
                                {warning.revocation_reason}"
                            </p>
                        </div>
                    )}

                    {/* Informasi Karyawan & Masa Berlaku */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Karyawan yang Dituju
                            </h3>
                            <div className="mt-3">
                                <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    {warning.employee.full_name}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    NIP: {warning.employee.employee_number}
                                </div>
                                <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    {warning.employee.department} &bull;{' '}
                                    {warning.employee.position}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Validitas Sanksi (UU Ketenagakerjaan)
                            </h3>
                            <div className="mt-3 space-y-2 text-xs text-gray-600 dark:text-gray-400">
                                <div className="flex justify-between">
                                    <span>Tanggal Kejadian:</span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-200">
                                        {warning.incident_date}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Tanggal Terbit:</span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-200">
                                        {warning.issued_date}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Berlaku Hingga:</span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-200">
                                        {warning.valid_until}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-gray-100 pt-2 dark:border-gray-700">
                                    <span>Status Masa Berlaku:</span>
                                    <span className="font-bold text-amber-600 dark:text-amber-400">
                                        {warning.status_label}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Uraian Kronologis Pelanggaran */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            Uraian Kronologis & Pelanggaran Tata Tertib
                        </h3>
                        <div className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                            {warning.description}
                        </div>

                        {warning.improvement_plan && (
                            <div className="mt-6 border-t border-gray-100 pt-4 dark:border-gray-700">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Rencana Perbaikan & Komitmen Karyawan
                                </h4>
                                <div className="mt-2 whitespace-pre-line text-sm text-gray-700 dark:text-gray-300">
                                    {warning.improvement_plan}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Konfirmasi Tanda Terima Digital Karyawan */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                    Status Tanda Terima Karyawan
                                </h3>
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                    Konfirmasi pembacaan dan pemahaman atas
                                    surat peringatan yang diterbitkan.
                                </p>
                            </div>
                            {!warning.is_acknowledged &&
                                isOwner &&
                                warning.status === 'active' && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowAcknowledgeModal(true)
                                        }
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                    >
                                        Konfirmasi Tanda Terima Digital
                                    </button>
                                )}
                        </div>

                        <div className="mt-4 rounded-lg bg-gray-50 p-4 text-xs dark:bg-gray-900/50">
                            {warning.is_acknowledged ? (
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2 font-semibold text-emerald-600 dark:text-emerald-400">
                                        <svg
                                            className="h-4 w-4"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M5 13l4 4L19 7"
                                            />
                                        </svg>
                                        Telah Dikonfirmasi oleh{' '}
                                        {warning.employee.full_name} pada{' '}
                                        {warning.acknowledged_at}
                                    </div>
                                    {warning.employee_notes && (
                                        <div className="mt-2 rounded border border-gray-200 bg-white p-3 text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                            <span className="block font-semibold text-gray-500">
                                                Tanggapan Karyawan:
                                            </span>
                                            {warning.employee_notes}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-amber-700 dark:text-amber-400">
                                    Karyawan belum melakukan konfirmasi tanda
                                    terima digital atas surat ini.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Tombol Aksi Tambahan untuk HR Admin */}
                    {canManage && warning.status === 'active' && (
                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={() => setShowRevokeModal(true)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 dark:border-rose-700 dark:bg-gray-800 dark:text-rose-400"
                            >
                                Cabut / Batalkan Surat Peringatan Ini
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Konfirmasi Tanda Terima (Karyawan) */}
            <Modal
                show={showAcknowledgeModal}
                onClose={() => setShowAcknowledgeModal(false)}
            >
                <form onSubmit={handleAcknowledgeSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Konfirmasi Tanda Terima Surat Peringatan
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Dengan menekan tombol konfirmasi, Anda menyatakan telah
                        membaca, memahami, dan menerima surat peringatan ini
                        secara resmi.
                    </p>

                    <div className="mt-4">
                        <label
                            htmlFor="employee_notes"
                            className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                        >
                            Catatan atau Tanggapan Pribadi (Opsional)
                        </label>
                        <textarea
                            id="employee_notes"
                            rows={4}
                            value={ackForm.data.employee_notes}
                            onChange={(e) =>
                                ackForm.setData(
                                    'employee_notes',
                                    e.target.value,
                                )
                            }
                            placeholder="Tuliskan komitmen atau tanggapan Anda jika diperlukan..."
                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-emerald-600 focus:ring-emerald-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                        />
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowAcknowledgeModal(false)}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={ackForm.processing}
                            className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                        >
                            {ackForm.processing
                                ? 'Menyimpan...'
                                : 'Saya Konfirmasi Tanda Terima'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Pencabutan Surat (HR Admin) */}
            <Modal
                show={showRevokeModal}
                onClose={() => setShowRevokeModal(false)}
            >
                <form onSubmit={handleRevokeSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-rose-600 dark:text-rose-400">
                        Pencabutan Surat Peringatan
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Tindakan ini akan membatalkan surat peringatan dan
                        statusnya akan diubah menjadi Dicabut / Dibatalkan.
                    </p>

                    <div className="mt-4">
                        <label
                            htmlFor="revocation_reason"
                            className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                        >
                            Alasan Pencabutan Surat (Wajib)
                        </label>
                        <textarea
                            id="revocation_reason"
                            rows={4}
                            value={revokeForm.data.revocation_reason}
                            onChange={(e) =>
                                revokeForm.setData(
                                    'revocation_reason',
                                    e.target.value,
                                )
                            }
                            placeholder="Jelaskan alasan pencabutan (misal: klarifikasi fakta baru, pemberian dispensasi khusus)..."
                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm shadow-sm focus:border-rose-600 focus:ring-rose-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            required
                        />
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowRevokeModal(false)}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={revokeForm.processing}
                            className="inline-flex min-h-[44px] items-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
                        >
                            {revokeForm.processing
                                ? 'Memproses...'
                                : 'Cabut Surat Peringatan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
