import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { TrainingDetail } from '@/types/training';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface TrainingShowProps {
    training: TrainingDetail;
    isOwner: boolean;
    canManage: boolean;
}

export default function TrainingShow({
    training,
    isOwner,
    canManage,
}: TrainingShowProps) {
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [showCompleteModal, setShowCompleteModal] = useState(false);

    // Form Reject
    const rejectForm = useForm({
        rejection_reason: '',
    });

    // Form Complete (Catat Sertifikat)
    const completeForm = useForm({
        certificate_no: training.certificate_no ?? '',
        certificate_issued_at: training.certificate_issued_at ?? '',
        certificate_expires_at: training.certificate_expires_at ?? '',
    });

    // Form Approve
    const approveForm = useForm({});

    const handleApprove = () => {
        if (
            confirm(
                'Apakah Anda yakin ingin menyetujui keikutsertaan pelatihan ini?',
            )
        ) {
            approveForm.post(route('trainings.approve', training.uuid));
        }
    };

    const handleRejectSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        rejectForm.post(route('trainings.reject', training.uuid), {
            onSuccess: () => setShowRejectModal(false),
        });
    };

    const handleCompleteSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        completeForm.post(route('trainings.complete', training.uuid), {
            onSuccess: () => setShowCompleteModal(false),
        });
    };

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Detail Program Pelatihan & Sertifikasi
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            {training.title} &bull; {training.provider}
                        </p>
                    </div>

                    <Link
                        href={route('trainings.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head title={`Detail Pelatihan - ${training.title}`} />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Kartu Status & Info Karyawan */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Peserta Pelatihan
                                </span>
                                <div className="mt-1 text-base font-bold text-gray-900 dark:text-gray-100">
                                    {training.employee.full_name}
                                </div>
                                <div className="text-xs text-gray-500">
                                    {training.employee.employee_number} &bull;{' '}
                                    {training.employee.department} -{' '}
                                    {training.employee.position}
                                </div>
                            </div>

                            <div className="flex flex-col sm:items-end">
                                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Status Pengajuan
                                </span>
                                <div className="mt-1">
                                    <span
                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                                            training.status_variant ===
                                            'success'
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                                : training.status_variant ===
                                                    'info'
                                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                                                  : training.status_variant ===
                                                      'danger'
                                                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300'
                                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                        }`}
                                    >
                                        {training.status_label}
                                    </span>
                                </div>
                                {training.approver_name && (
                                    <div className="mt-2 text-xs text-gray-500">
                                        Disetujui oleh:{' '}
                                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                                            {training.approver_name}
                                        </span>{' '}
                                        pada {training.approved_at}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Jika Selesai: Kartu Sertifikasi Resmi */}
                    {training.status === 'completed' &&
                        training.certificate_no && (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-6 dark:border-emerald-800/40 dark:bg-emerald-950/20">
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div>
                                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                                            Informasi Sertifikat Resmi
                                        </span>
                                        <div className="mt-1 font-mono text-lg font-extrabold text-emerald-900 dark:text-emerald-200">
                                            No: {training.certificate_no}
                                        </div>
                                        <div className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                                            Tanggal Terbit:{' '}
                                            {training.certificate_issued_at ??
                                                '-'}
                                            {training.certificate_expires_at &&
                                                ` | Masa Berlaku Hingga: ${training.certificate_expires_at}`}
                                        </div>
                                    </div>

                                    <div>
                                        {training.is_expired ? (
                                            <span className="inline-flex rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                                                Sertifikat Kedaluwarsa
                                            </span>
                                        ) : training.is_expiring_soon ? (
                                            <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                                Kedaluwarsa Kurang dari 60 Hari
                                            </span>
                                        ) : (
                                            <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                                Sertifikasi Aktif & Sah
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                    {/* Jika Ditolak: Kartu Alasan Penolakan */}
                    {training.status === 'rejected' &&
                        training.rejection_reason && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-6 dark:border-rose-900/40 dark:bg-rose-950/20">
                                <span className="text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-400">
                                    Alasan Penolakan
                                </span>
                                <p className="mt-2 text-sm text-rose-900 dark:text-rose-200">
                                    {training.rejection_reason}
                                </p>
                            </div>
                        )}

                    {/* Informasi Rinci Pelatihan */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                            Rincian Agenda Pelatihan
                        </h3>

                        <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Jenis Pelatihan
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {training.training_type_label}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Penyelenggara
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {training.provider}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Lokasi / Media Pelaksanaan
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {training.location}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Estimasi Biaya
                                </dt>
                                <dd className="mt-1 font-mono text-sm font-bold text-gray-900 dark:text-gray-100">
                                    {formatCurrency(training.cost)}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Tanggal Mulai
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {training.start_date}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Tanggal Selesai
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {training.end_date}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {/* Tombol Aksi Persetujuan / Input Sertifikat */}
                    <div className="flex flex-wrap items-center justify-end gap-3 pt-4">
                        {training.status === 'pending' && canManage && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowRejectModal(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 dark:border-rose-700 dark:bg-gray-800 dark:text-rose-400"
                                >
                                    Tolak Pengajuan
                                </button>
                                <PrimaryButton
                                    onClick={handleApprove}
                                    disabled={approveForm.processing}
                                    className="min-h-[44px]"
                                >
                                    {approveForm.processing
                                        ? 'Menyetujui...'
                                        : 'Setujui Pelatihan'}
                                </PrimaryButton>
                            </>
                        )}

                        {training.status === 'approved' &&
                            (isOwner || canManage) && (
                                <PrimaryButton
                                    onClick={() => setShowCompleteModal(true)}
                                    className="min-h-[44px]"
                                >
                                    Catat Sertifikat & Selesaikan Pelatihan
                                </PrimaryButton>
                            )}
                    </div>
                </div>
            </div>

            {/* Modal Tolak */}
            <Modal
                show={showRejectModal}
                onClose={() => setShowRejectModal(false)}
            >
                <form onSubmit={handleRejectSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Tolak Pengajuan Pelatihan
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Mohon berikan alasan penolakan yang jelas agar karyawan
                        mendapatkan informasi yang transparan.
                    </p>

                    <div className="mt-4">
                        <InputLabel
                            htmlFor="rejection_reason"
                            value="Alasan Penolakan"
                        />
                        <textarea
                            id="rejection_reason"
                            rows={3}
                            value={rejectForm.data.rejection_reason}
                            onChange={(e) =>
                                rejectForm.setData(
                                    'rejection_reason',
                                    e.target.value,
                                )
                            }
                            placeholder="Tuliskan alasan penolakan..."
                            className="mt-1 block w-full rounded-lg border-gray-300 text-sm text-gray-900 shadow-sm focus:border-rose-600 focus:ring-rose-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            required
                        />
                        {rejectForm.errors.rejection_reason && (
                            <p className="mt-1 text-xs text-rose-600">
                                {rejectForm.errors.rejection_reason}
                            </p>
                        )}
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowRejectModal(false)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={rejectForm.processing}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
                        >
                            {rejectForm.processing
                                ? 'Menolak...'
                                : 'Konfirmasi Tolak'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Selesai & Sertifikat */}
            <Modal
                show={showCompleteModal}
                onClose={() => setShowCompleteModal(false)}
            >
                <form onSubmit={handleCompleteSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Catat Sertifikasi & Selesaikan Program
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Masukkan nomor sertifikat resmi dan masa berlaku
                        kompetensi yang diperoleh.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel
                                htmlFor="certificate_no"
                                value="Nomor Sertifikat Resmi"
                            />
                            <TextInput
                                id="certificate_no"
                                type="text"
                                value={completeForm.data.certificate_no}
                                onChange={(e) =>
                                    completeForm.setData(
                                        'certificate_no',
                                        e.target.value,
                                    )
                                }
                                placeholder="Contoh: CERT-AWS-2026-9901"
                                className="mt-1 block w-full font-mono"
                                required
                            />
                            {completeForm.errors.certificate_no && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {completeForm.errors.certificate_no}
                                </p>
                            )}
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="certificate_issued_at"
                                value="Tanggal Terbit Sertifikat"
                            />
                            <TextInput
                                id="certificate_issued_at"
                                type="date"
                                value={completeForm.data.certificate_issued_at}
                                onChange={(e) =>
                                    completeForm.setData(
                                        'certificate_issued_at',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full"
                                required
                            />
                            {completeForm.errors.certificate_issued_at && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {completeForm.errors.certificate_issued_at}
                                </p>
                            )}
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="certificate_expires_at"
                                value="Tanggal Kedaluwarsa (Kosongkan jika seumur hidup)"
                            />
                            <TextInput
                                id="certificate_expires_at"
                                type="date"
                                value={completeForm.data.certificate_expires_at}
                                onChange={(e) =>
                                    completeForm.setData(
                                        'certificate_expires_at',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full"
                            />
                            {completeForm.errors.certificate_expires_at && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {completeForm.errors.certificate_expires_at}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowCompleteModal(false)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Batal
                        </button>
                        <PrimaryButton
                            disabled={completeForm.processing}
                            className="min-h-[44px]"
                        >
                            {completeForm.processing
                                ? 'Menyimpan...'
                                : 'Simpan & Selesaikan'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
