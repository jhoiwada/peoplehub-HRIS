import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { LetterDetail, SignerOption } from '@/types/employment-letter';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    letter: LetterDetail;
    canApprove: boolean;
    isOwner: boolean;
    signers: SignerOption[];
}

export default function ShowLetter({ letter, canApprove, signers }: Props) {
    const [isApproveOpen, setIsApproveOpen] = useState(false);
    const [isRejectOpen, setIsRejectOpen] = useState(false);

    const [letterNumber, setLetterNumber] = useState('');
    const [issuedAt, setIssuedAt] = useState(
        letter.issued_at_raw || new Date().toISOString().split('T')[0],
    );
    const [signerId, setSignerId] = useState<number | string>(
        letter.signer_id || (signers[0]?.id ?? ''),
    );
    const [rejectionReason, setRejectionReason] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleApprove = () => {
        setSubmitting(true);
        router.post(
            route('employment-letters.approve', letter.uuid),
            {
                letter_number: letterNumber || null,
                issued_at: issuedAt || null,
                signer_employee_id: signerId ? Number(signerId) : null,
            },
            {
                onFinish: () => {
                    setSubmitting(false);
                    setIsApproveOpen(false);
                },
            },
        );
    };

    const handleReject = () => {
        if (!rejectionReason.trim()) {
            alert('Alasan penolakan wajib diisi.');
            return;
        }

        setSubmitting(true);
        router.post(
            route('employment-letters.reject', letter.uuid),
            {
                reason: rejectionReason,
            },
            {
                onFinish: () => {
                    setSubmitting(false);
                    setIsRejectOpen(false);
                },
            },
        );
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                        Disetujui
                    </span>
                );
            case 'rejected':
                return (
                    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">
                        Ditolak
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                        Menunggu Persetujuan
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
                            href={route('employment-letters.index')}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                            title="Kembali ke Daftar Surat"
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
                                    Detail Surat Keterangan
                                </h2>
                                {getStatusBadge(letter.status)}
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Nomor Ref:{' '}
                                {letter.letter_number || 'Belum diterbitkan'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {letter.status === 'approved' && (
                            <a
                                href={route(
                                    'employment-letters.print',
                                    letter.uuid,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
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
                                        d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                                    />
                                </svg>
                                Cetak Dokumen Resmi
                            </a>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Detail Surat - ${letter.letter_type_label}`} />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 sm:px-6 lg:px-8">
                    {/* Alert Penolakan jika berstatus rejected */}
                    {letter.status === 'rejected' && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5">
                            <div className="flex items-start gap-3">
                                <div className="rounded-full bg-rose-100 p-1 text-rose-600">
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
                                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                        />
                                    </svg>
                                </div>
                                <div>
                                    <h4 className="text-sm font-semibold text-rose-900">
                                        Permohonan Surat Ditolak
                                    </h4>
                                    <p className="mt-1 text-xs text-rose-700">
                                        Alasan:{' '}
                                        {letter.rejection_reason ||
                                            'Tidak ada alasan spesifik.'}
                                    </p>
                                    <p className="mt-1 text-xs text-rose-500">
                                        Ditolak oleh{' '}
                                        {letter.rejecter_name ?? 'HR Admin'}{' '}
                                        pada {letter.rejected_at}.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Informasi Utama Surat & Pemohon */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Kolom Kiri: Detail Surat */}
                        <div className="space-y-6 lg:col-span-2">
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                                <h3 className="text-base font-semibold text-slate-900">
                                    Informasi Surat Keterangan
                                </h3>

                                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                                    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                                        <dt className="font-medium text-slate-500">
                                            Jenis Surat
                                        </dt>
                                        <dd className="font-semibold text-slate-900 sm:col-span-2">
                                            {letter.letter_type_label}
                                        </dd>
                                    </div>
                                    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                                        <dt className="font-medium text-slate-500">
                                            Nomor Resmi
                                        </dt>
                                        <dd className="font-mono text-sm font-bold text-indigo-700 sm:col-span-2">
                                            {letter.letter_number ||
                                                'Akan dibuat otomatis saat disetujui'}
                                        </dd>
                                    </div>
                                    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                                        <dt className="font-medium text-slate-500">
                                            Tujuan / Keperluan
                                        </dt>
                                        <dd className="text-slate-800 sm:col-span-2">
                                            {letter.purpose}
                                        </dd>
                                    </div>
                                    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                                        <dt className="font-medium text-slate-500">
                                            Tanggal Pengajuan
                                        </dt>
                                        <dd className="text-slate-800 sm:col-span-2">
                                            {letter.created_at}
                                        </dd>
                                    </div>
                                    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                                        <dt className="font-medium text-slate-500">
                                            Tanggal Diterbitkan
                                        </dt>
                                        <dd className="text-slate-800 sm:col-span-2">
                                            {letter.issued_at || '-'}
                                        </dd>
                                    </div>
                                    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                                        <dt className="font-medium text-slate-500">
                                            Catatan Pemohon
                                        </dt>
                                        <dd className="text-slate-800 sm:col-span-2">
                                            {letter.notes || '-'}
                                        </dd>
                                    </div>
                                    {letter.signer_name && (
                                        <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
                                            <dt className="font-medium text-slate-500">
                                                Penandatangan
                                            </dt>
                                            <dd className="text-slate-800 sm:col-span-2">
                                                <div className="font-semibold">
                                                    {letter.signer_name}
                                                </div>
                                                <div className="text-xs text-slate-500">
                                                    {letter.signer_position}
                                                </div>
                                            </dd>
                                        </div>
                                    )}
                                </dl>
                            </div>

                            {/* Tombol Aksi Verifikasi untuk HR/Manager */}
                            {canApprove && letter.status === 'pending' && (
                                <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-6">
                                    <div className="flex-1">
                                        <h4 className="text-sm font-semibold text-slate-900">
                                            Persetujuan Permohonan Dokumen
                                        </h4>
                                        <p className="text-xs text-slate-500">
                                            Sebagai atasan / HR, Anda dapat
                                            menyetujui surat ini untuk
                                            diterbitkan atau menolaknya.
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setIsRejectOpen(true)
                                            }
                                            className="inline-flex min-h-[44px] items-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-700 shadow-sm transition-colors hover:bg-rose-50"
                                        >
                                            Tolak
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setIsApproveOpen(true)
                                            }
                                            className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700"
                                        >
                                            Setujui Surat
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Kolom Kanan: Profil Karyawan */}
                        <div className="space-y-6">
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                                <h3 className="text-base font-semibold text-slate-900">
                                    Profil Karyawan
                                </h3>

                                <div className="mt-4 space-y-4 text-sm">
                                    <div>
                                        <span className="block text-xs text-slate-500">
                                            Nama Lengkap
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            {letter.employee.full_name}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-xs text-slate-500">
                                            Nomor Induk Karyawan
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            {letter.employee.employee_number}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-xs text-slate-500">
                                            Departemen
                                        </span>
                                        <span className="text-slate-800">
                                            {letter.employee.department}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-xs text-slate-500">
                                            Jabatan
                                        </span>
                                        <span className="text-slate-800">
                                            {letter.employee.position}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="block text-xs text-slate-500">
                                            Tanggal Bergabung (Join Date)
                                        </span>
                                        <span className="text-slate-800">
                                            {letter.employee.join_date}
                                        </span>
                                    </div>
                                    {letter.employee.resign_date && (
                                        <div>
                                            <span className="block text-xs text-slate-500">
                                                Tanggal Berakhir (Resign Date)
                                            </span>
                                            <span className="text-slate-800">
                                                {letter.employee.resign_date}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Modal Persetujuan */}
                    {isApproveOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                                <h3 className="text-lg font-bold text-slate-900">
                                    Setujui Penerbitan Surat Resmi
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Tentukan nomor surat atau biarkan kosong
                                    untuk penomoran otomatis berstandar
                                    perusahaan.
                                </p>

                                <div className="mt-4 space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700">
                                            Nomor Surat Resmi (Opsional,
                                            kosongkan untuk auto-generate)
                                        </label>
                                        <input
                                            type="text"
                                            value={letterNumber}
                                            onChange={(e) =>
                                                setLetterNumber(e.target.value)
                                            }
                                            placeholder="Contoh: 001/HR-PH/SKK/XI/2026"
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700">
                                            Tanggal Terbit Surat
                                        </label>
                                        <input
                                            type="date"
                                            value={issuedAt}
                                            onChange={(e) =>
                                                setIssuedAt(e.target.value)
                                            }
                                            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                        />
                                    </div>

                                    {signers.length > 0 && (
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700">
                                                Pejabat Penandatangan Surat
                                            </label>
                                            <select
                                                value={signerId}
                                                onChange={(e) =>
                                                    setSignerId(e.target.value)
                                                }
                                                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-indigo-500"
                                            >
                                                {signers.map((s) => (
                                                    <option
                                                        key={s.id}
                                                        value={s.id}
                                                    >
                                                        {s.name} ({s.position})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsApproveOpen(false)}
                                        className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="button"
                                        disabled={submitting}
                                        onClick={handleApprove}
                                        className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                                    >
                                        {submitting
                                            ? 'Memproses...'
                                            : 'Konfirmasi Setujui'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Modal Penolakan */}
                    {isRejectOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
                            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
                                <h3 className="text-lg font-bold text-slate-900">
                                    Tolak Permohonan Surat
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                    Berikan alasan penolakan yang jelas agar
                                    pemohon memahami kekurangan berkas atau
                                    persyaratannya.
                                </p>

                                <div className="mt-4">
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Alasan Penolakan{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={rejectionReason}
                                        onChange={(e) =>
                                            setRejectionReason(e.target.value)
                                        }
                                        placeholder="Contoh: Masa kerja belum memenuhi ketentuan minimum atau keperluan belum spesifik..."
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
