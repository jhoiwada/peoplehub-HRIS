import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ClaimDetail } from '@/types/reimbursement';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface Props {
    claim: ClaimDetail;
    canApprove: boolean;
    canMarkPaid: boolean;
}

const formatIdr = (val: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(val);
};

export default function Show({ claim, canApprove, canMarkPaid }: Props) {
    const [isApproving, setIsApproving] = useState(false);
    const [isRejecting, setIsRejecting] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');

    const handleApprove = () => {
        if (
            confirm(
                'Apakah Anda yakin ingin menyetujui pengajuan reimbursement ini?',
            )
        ) {
            setIsApproving(true);
            router.post(
                route('reimbursement.approve', claim.uuid),
                {},
                {
                    onFinish: () => setIsApproving(false),
                },
            );
        }
    };

    const handleRejectSubmit = () => {
        if (!rejectionReason.trim()) {
            alert('Mohon cantumkan alasan penolakan secara jelas.');
            return;
        }

        setIsRejecting(true);
        router.post(
            route('reimbursement.reject', claim.uuid),
            { rejection_reason: rejectionReason },
            {
                onFinish: () => {
                    setIsRejecting(false);
                    setShowRejectModal(false);
                },
            },
        );
    };

    const handleMarkPaid = () => {
        if (
            confirm(
                'Konfirmasi bahwa nominal klaim ini telah ditransfer / dicairkan ke rekening karyawan?',
            )
        ) {
            router.post(route('reimbursement.mark-paid', claim.uuid));
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'paid':
                return 'bg-purple-50 text-purple-800 border-purple-300 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800';
            case 'approved':
                return 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800';
            case 'approved_by_manager':
                return 'bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800';
            case 'rejected':
                return 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800';
            default:
                return 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                                Rincian Klaim Reimbursement
                            </h1>
                            <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadge(
                                    claim.status,
                                )}`}
                            >
                                {claim.status_label}
                            </span>
                        </div>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            {claim.employee.name} ({claim.employee.number}) |
                            Diajukan pada {claim.created_at}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href={route('reimbursement.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            Kembali
                        </Link>

                        {canApprove && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowRejectModal(true)}
                                    disabled={isApproving || isRejecting}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-sm font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 dark:border-rose-700 dark:bg-slate-800 dark:text-rose-400"
                                >
                                    Tolak Klaim
                                </button>

                                <button
                                    type="button"
                                    onClick={handleApprove}
                                    disabled={isApproving || isRejecting}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                                >
                                    {isApproving
                                        ? 'Memproses...'
                                        : 'Setujui Klaim'}
                                </button>
                            </>
                        )}

                        {canMarkPaid && (
                            <button
                                type="button"
                                onClick={handleMarkPaid}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-purple-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-purple-800 dark:bg-purple-600 dark:hover:bg-purple-700"
                            >
                                Tandai Telah Dicairkan
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <Head title={`Rincian Klaim - ${claim.type_name}`} />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Alasan Penolakan Jika Ditolak */}
                    {claim.status === 'rejected' && claim.rejection_reason && (
                        <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-900 shadow-sm dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
                            <p className="text-sm font-semibold">
                                Pengajuan Ditolak:
                            </p>
                            <p className="mt-1 text-sm">
                                {claim.rejection_reason}
                            </p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Kolom Kiri: Rincian Klaim & Bukti Struk */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Rincian Pengeluaran */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <h2 className="border-b border-slate-200 pb-3 text-base font-bold uppercase tracking-wider text-slate-900 dark:border-slate-700 dark:text-slate-100">
                                    Informasi Pengeluaran
                                </h2>

                                <div className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Kategori Biaya
                                        </p>
                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                            {claim.type_name} ({claim.type_code}
                                            )
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Tanggal Transaksi
                                        </p>
                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                            {claim.claim_date}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Nominal Klaim
                                        </p>
                                        <p className="text-2xl font-black text-slate-900 dark:text-slate-100">
                                            {formatIdr(claim.amount)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Rekening Tujuan Pencairan
                                        </p>
                                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                                            {claim.employee.bank_name || 'BCA'}{' '}
                                            -{' '}
                                            {claim.employee.bank_account_no ||
                                                'Tercatat di HR'}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-700">
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Keterangan / Uraian
                                    </p>
                                    <p className="mt-1 whitespace-pre-line text-sm text-slate-800 dark:text-slate-200">
                                        {claim.description}
                                    </p>
                                </div>
                            </div>

                            {/* Bukti Nota / Kwitansi */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <h2 className="border-b border-slate-200 pb-3 text-base font-bold uppercase tracking-wider text-slate-900 dark:border-slate-700 dark:text-slate-100">
                                    Bukti Struk / Nota Pembayaran
                                </h2>

                                <div className="mt-4">
                                    {claim.receipt_url ? (
                                        <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                                <p className="text-xs text-slate-500">
                                                    Nama Berkas:{' '}
                                                    <span className="font-medium text-slate-700 dark:text-slate-300">
                                                        {claim.receipt_name}
                                                    </span>
                                                </p>
                                                <a
                                                    href={claim.receipt_url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center text-xs font-semibold text-sky-700 hover:underline dark:text-sky-400"
                                                >
                                                    Buka Ukuran Asli
                                                </a>
                                            </div>

                                            {claim.receipt_url.match(
                                                /\.(jpeg|jpg|png|webp)$/i,
                                            ) ? (
                                                <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2 text-center dark:border-slate-700 dark:bg-slate-900/40">
                                                    <img
                                                        src={claim.receipt_url}
                                                        alt="Bukti Nota"
                                                        className="mx-auto max-h-96 rounded object-contain shadow-sm"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-700 dark:bg-slate-900/40">
                                                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                                        Dokumen Bukti Berformat
                                                        PDF
                                                    </p>
                                                    <a
                                                        href={claim.receipt_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-md bg-sky-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-800"
                                                    >
                                                        Unduh / Pratinjau
                                                        Dokumen PDF
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="p-6 text-center text-xs text-slate-500">
                                            Tidak ada lampiran berkas untuk
                                            pengajuan ini.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan: Identitas Karyawan & Timeline Persetujuan Bertingkat */}
                        <div className="space-y-6">
                            {/* Identitas Karyawan */}
                            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Pemohon Klaim
                                </h3>
                                <p className="font-bold text-slate-900 dark:text-slate-100">
                                    {claim.employee.name}
                                </p>
                                <p className="text-xs text-slate-500">
                                    {claim.employee.number} -{' '}
                                    {claim.employee.position}
                                </p>
                                <p className="text-xs text-slate-500">
                                    {claim.employee.department} |{' '}
                                    {claim.employee.branch}
                                </p>
                            </div>

                            {/* Timeline Persetujuan Bertingkat */}
                            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                                <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Alur Verifikasi Bertingkat
                                </h3>

                                <div className="space-y-5 text-xs">
                                    {/* 1. Pengajuan Karyawan */}
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                                                ✓
                                            </div>
                                            <div className="my-1 h-full w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 dark:text-slate-100">
                                                Pengajuan Klaim Diterima
                                            </p>
                                            <p className="text-slate-500">
                                                Diajukan pada {claim.created_at}
                                            </p>
                                        </div>
                                    </div>

                                    {/* 2. Persetujuan Manajer */}
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div
                                                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                                    claim.manager_approved_at
                                                        ? 'bg-emerald-600 text-white'
                                                        : claim.status ===
                                                            'rejected'
                                                          ? 'bg-rose-600 text-white'
                                                          : 'border border-amber-300 bg-amber-100 text-amber-800'
                                                }`}
                                            >
                                                {claim.manager_approved_at
                                                    ? '✓'
                                                    : '2'}
                                            </div>
                                            <div className="my-1 h-full w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 dark:text-slate-100">
                                                Verifikasi Manajer Langsung
                                            </p>
                                            {claim.manager_approved_at ? (
                                                <p className="text-slate-500">
                                                    Disetujui oleh{' '}
                                                    {claim.manager_approver ||
                                                        'Atasan'}{' '}
                                                    ({claim.manager_approved_at}
                                                    )
                                                </p>
                                            ) : (
                                                <p className="font-medium text-amber-700 dark:text-amber-400">
                                                    Menunggu pemeriksaan atasan
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* 3. Persetujuan Finance / HR */}
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div
                                                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                                    claim.finance_approved_at
                                                        ? 'bg-emerald-600 text-white'
                                                        : 'border border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-600 dark:bg-slate-800'
                                                }`}
                                            >
                                                {claim.finance_approved_at
                                                    ? '✓'
                                                    : '3'}
                                            </div>
                                            <div className="my-1 h-full w-0.5 bg-slate-200 dark:bg-slate-700"></div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 dark:text-slate-100">
                                                Verifikasi HR / Finance
                                            </p>
                                            {claim.finance_approved_at ? (
                                                <p className="text-slate-500">
                                                    Disetujui oleh{' '}
                                                    {claim.finance_approver ||
                                                        'Finance'}{' '}
                                                    ({claim.finance_approved_at}
                                                    )
                                                </p>
                                            ) : (
                                                <p className="text-slate-500">
                                                    Menunggu persetujuan final
                                                    keuangan
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* 4. Pencairan Dana */}
                                    <div className="flex gap-3">
                                        <div className="flex flex-col items-center">
                                            <div
                                                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                                                    claim.paid_at
                                                        ? 'bg-purple-600 text-white'
                                                        : 'border border-slate-300 bg-slate-100 text-slate-500 dark:border-slate-600 dark:bg-slate-800'
                                                }`}
                                            >
                                                {claim.paid_at ? '✓' : '4'}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 dark:text-slate-100">
                                                Pencairan Dana (Disbursement)
                                            </p>
                                            {claim.paid_at ? (
                                                <p className="font-semibold text-purple-700 dark:text-purple-300">
                                                    Telah ditransfer pada{' '}
                                                    {claim.paid_at}
                                                </p>
                                            ) : (
                                                <p className="text-slate-500">
                                                    Belum dicairkan
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Alasan Penolakan */}
            {showRejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
                    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-slate-800">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                            Tolak Pengajuan Reimbursement
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                            Berikan alasan penolakan yang jelas agar karyawan
                            memahami ketidaksesuaian klaim.
                        </p>

                        <div className="mt-4">
                            <textarea
                                rows={4}
                                required
                                value={rejectionReason}
                                onChange={(e) =>
                                    setRejectionReason(e.target.value)
                                }
                                placeholder="Contoh: Bukti struk tidak jelas / melebihi ketentuan plafon rawat jalan..."
                                className="w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-rose-500 focus:ring-rose-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                            />
                        </div>

                        <div className="mt-5 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowRejectModal(false)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={handleRejectSubmit}
                                disabled={isRejecting}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-800 disabled:opacity-50"
                            >
                                {isRejecting
                                    ? 'Menolak...'
                                    : 'Konfirmasi Tolak'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
