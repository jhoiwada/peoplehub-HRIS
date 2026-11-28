import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ChangeRequestDetail } from '@/types/employee-change-request';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    changeRequest: ChangeRequestDetail;
    canManage: boolean;
    isOwner: boolean;
}

export default function ChangeRequestShow({ changeRequest, canManage }: Props) {
    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleApprove = () => {
        if (
            !confirm(
                'Apakah Anda yakin ingin menyetujui perubahan data ini dan menerapkannya pada profil karyawan?',
            )
        ) {
            return;
        }

        setSubmitting(true);
        router.post(
            route('profile.change-requests.approve', changeRequest.uuid),
            {},
            {
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleReject = () => {
        if (!rejectReason.trim()) {
            alert('Alasan penolakan wajib diisi.');
            return;
        }

        setSubmitting(true);
        router.post(
            route('profile.change-requests.reject', changeRequest.uuid),
            { reject_reason: rejectReason },
            {
                onFinish: () => {
                    setSubmitting(false);
                    setIsRejectOpen(false);
                },
            },
        );
    };

    const fieldLabels: Record<string, string> = {
        phone: 'Nomor Telepon',
        email_personal: 'Email Pribadi',
        address_domicile: 'Alamat Domisili',
        address_ktp: 'Alamat KTP',
        bank_name: 'Nama Bank',
        bank_account_no: 'Nomor Rekening',
        bank_account_name: 'Nama Pemilik Rekening',
    };

    const keys = Object.keys(changeRequest.proposed_data);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('profile.change-requests.index')}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                            title="Kembali ke Daftar Permohonan"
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
                            <div className="flex items-center gap-2">
                                <h2 className="text-xl font-bold leading-tight text-slate-900">
                                    Verifikasi Perubahan Data:{' '}
                                    {changeRequest.employee.full_name}
                                </h2>
                                <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                        changeRequest.status === 'approved'
                                            ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                                            : changeRequest.status ===
                                                'rejected'
                                              ? 'border border-rose-200 bg-rose-50 text-rose-800'
                                              : 'border border-amber-200 bg-amber-50 text-amber-800'
                                    }`}
                                >
                                    {changeRequest.status_label}
                                </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                {changeRequest.employee.employee_number} |{' '}
                                {changeRequest.employee.department} -{' '}
                                {changeRequest.employee.position}
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head
                title={`Perubahan Data - ${changeRequest.employee.full_name}`}
            />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">
                    {/* Alert Penolakan jika berstatus rejected */}
                    {changeRequest.status === 'rejected' && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5">
                            <h4 className="text-sm font-semibold text-rose-900">
                                Permohonan Perubahan Ditolak
                            </h4>
                            <p className="mt-1 text-xs text-rose-700">
                                Alasan:{' '}
                                {changeRequest.reject_reason ||
                                    'Tidak ada alasan spesifik.'}
                            </p>
                            <p className="mt-1 text-xs text-rose-500">
                                Ditolak oleh{' '}
                                {changeRequest.reviewer_name ?? 'HR Admin'} pada{' '}
                                {changeRequest.reviewed_at}.
                            </p>
                        </div>
                    )}

                    {/* Komparasi Side-by-Side Data Lama vs Baru */}
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="border-b border-slate-100 px-6 py-4">
                            <h3 className="text-base font-semibold text-slate-900">
                                Komparasi Data Profil
                            </h3>
                            <p className="text-xs text-slate-500">
                                Perbandingan nilai data saat ini terhadap nilai
                                baru yang diajukan.
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm text-slate-600">
                                <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold">
                                            Bidang Data
                                        </th>
                                        <th className="px-6 py-3 font-semibold">
                                            Data Semula (Profil Saat Ini)
                                        </th>
                                        <th className="px-6 py-3 font-semibold">
                                            Data Baru yang Diajukan
                                        </th>
                                        <th className="px-6 py-3 font-semibold">
                                            Status Perubahan
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                    {keys.map((key) => {
                                        const oldVal =
                                            changeRequest.current_data[key] ||
                                            '-';
                                        const newVal =
                                            changeRequest.proposed_data[key] ||
                                            '-';
                                        const isChanged = oldVal !== newVal;

                                        return (
                                            <tr
                                                key={key}
                                                className={
                                                    isChanged
                                                        ? 'bg-indigo-50/20'
                                                        : ''
                                                }
                                            >
                                                <td className="px-6 py-4 font-semibold text-slate-900">
                                                    {fieldLabels[key] || key}
                                                </td>
                                                <td className="px-6 py-4 font-mono text-slate-600">
                                                    {oldVal}
                                                </td>
                                                <td className="px-6 py-4 font-mono font-bold text-indigo-700">
                                                    {newVal}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {isChanged ? (
                                                        <span className="inline-block rounded bg-indigo-100 px-2 py-0.5 font-bold text-indigo-800">
                                                            Berubah
                                                        </span>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            Tidak Berubah
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {changeRequest.reason && (
                            <div className="border-t border-slate-100 bg-slate-50/50 p-6">
                                <span className="block text-xs font-semibold text-slate-700">
                                    Alasan Permohonan Karyawan:
                                </span>
                                <p className="mt-1 text-xs text-slate-600">
                                    {changeRequest.reason}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Action Bar Persetujuan HR */}
                    {canManage && changeRequest.status === 'pending' && (
                        <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/50 p-6">
                            <div>
                                <h4 className="text-sm font-semibold text-slate-900">
                                    Verifikasi Permohonan Perubahan
                                </h4>
                                <p className="text-xs text-slate-500">
                                    Menyetujui akan langsung memperbarui data
                                    pada tabel master karyawan.
                                </p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsRejectOpen(true)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-700 shadow-sm hover:bg-rose-50"
                                >
                                    Tolak Permohonan
                                </button>
                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={handleApprove}
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-6 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {submitting
                                        ? 'Memproses...'
                                        : 'Setujui & Terapkan'}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Modal Penolakan */}
                    {isRejectOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                                <h3 className="text-lg font-bold text-slate-900">
                                    Tolak Permohonan Perubahan Data
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Berikan alasan penolakan agar karyawan dapat
                                    memperbaiki data yang diajukan.
                                </p>

                                <div className="mt-4">
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Alasan Penolakan{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={rejectReason}
                                        onChange={(e) =>
                                            setRejectReason(e.target.value)
                                        }
                                        placeholder="Contoh: Nomor rekening harus atas nama karyawan yang bersangkutan..."
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-rose-500 focus:ring-rose-500"
                                    />
                                </div>

                                <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsRejectOpen(false)}
                                        className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="button"
                                        disabled={submitting}
                                        onClick={handleReject}
                                        className="inline-flex min-h-[44px] items-center rounded-lg bg-rose-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
                                    >
                                        {submitting
                                            ? 'Menolak...'
                                            : 'Konfirmasi Tolak'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
