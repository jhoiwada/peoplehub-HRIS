import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ContractDetail, ContractHistoryItem } from '@/types/contract';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface ContractShowProps {
    contract: ContractDetail;
    history: ContractHistoryItem[];
}

export default function ContractShow({ contract, history }: ContractShowProps) {
    const [showExtendModal, setShowExtendModal] = useState(false);
    const [showPromoteModal, setShowPromoteModal] = useState(false);
    const [showTerminateModal, setShowTerminateModal] = useState(false);

    // Form Perpanjangan
    const extendForm = useForm({
        new_start_date:
            contract.raw_end_date || new Date().toISOString().split('T')[0],
        new_end_date: '',
        new_base_salary: String(contract.base_salary),
        notes: `Perpanjangan PKWT Ke-${contract.sequence_number + 1}`,
    });

    // Form Pengangkatan Tetap
    const promoteForm = useForm({
        effective_date:
            contract.raw_end_date || new Date().toISOString().split('T')[0],
        base_salary: String(contract.base_salary),
        notes: 'Pengangkatan resmi menjadi Karyawan Tetap (PKWTT)',
    });

    // Form Pengakhiran / Selesai Kontrak
    const terminateForm = useForm({
        status: 'completed',
        compensation_amount: String(contract.estimated_compensation),
        notes: 'Kontrak kerja selesai sesuai jangka waktu yang disepakati.',
    });

    const handleExtendSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        extendForm.post(route('contracts.extend', contract.uuid), {
            onSuccess: () => setShowExtendModal(false),
        });
    };

    const handlePromoteSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        promoteForm.post(route('contracts.promote', contract.uuid), {
            onSuccess: () => setShowPromoteModal(false),
        });
    };

    const handleTerminateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        terminateForm.post(route('contracts.terminate', contract.uuid), {
            onSuccess: () => setShowTerminateModal(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-bold text-gray-500 dark:text-gray-400">
                                {contract.contract_number}
                            </span>
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    contract.status_variant === 'success'
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                        : contract.status_variant === 'danger'
                                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                          : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                }`}
                            >
                                {contract.status_label}
                            </span>
                            {contract.days_remaining !== null && (
                                <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                        contract.urgency === 'critical'
                                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                            : contract.urgency === 'warning'
                                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                              : 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                                    }`}
                                >
                                    {contract.days_remaining <= 0
                                        ? 'Masa Berlaku Habis'
                                        : `${contract.days_remaining} Hari Tersisa`}
                                </span>
                            )}
                        </div>
                        <h2 className="mt-1 text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            {contract.employee.full_name} (
                            {contract.contract_type_label})
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {contract.is_active && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setShowExtendModal(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                                >
                                    Perpanjang PKWT
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowPromoteModal(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                >
                                    Angkat Jadi Tetap (PKWTT)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowTerminateModal(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-700 shadow-sm transition hover:bg-rose-50 dark:border-rose-700 dark:bg-gray-800 dark:text-rose-400"
                                >
                                    Selesaikan Kontrak
                                </button>
                            </>
                        )}
                        <Link
                            href={route('contracts.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Kembali
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Kontrak: ${contract.contract_number}`} />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan Data Karyawan & Masa Kontrak */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Profil Karyawan
                            </h3>
                            <div className="mt-3">
                                <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                    {contract.employee.full_name}
                                </div>
                                <div className="font-mono text-sm text-gray-500">
                                    NIP: {contract.employee.employee_number}
                                </div>
                                <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                    {contract.employee.department_name} &bull;{' '}
                                    {contract.employee.position_name}
                                </div>
                                <div className="mt-1 text-xs text-gray-400">
                                    Bergabung Sejak:{' '}
                                    {contract.employee.join_date}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Ketentuan Kontrak
                            </h3>
                            <div className="mt-3 space-y-2 text-xs text-gray-600 dark:text-gray-400">
                                <div className="flex justify-between">
                                    <span>Jenis Perjanjian:</span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                        {contract.contract_type_label} (Ke-
                                        {contract.sequence_number})
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Tanggal Mulai:</span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                        {contract.start_date}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Tanggal Berakhir:</span>
                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                        {contract.end_date}
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-gray-100 pt-2 dark:border-gray-700">
                                    <span>Gaji Pokok Tertera:</span>
                                    <span className="font-bold text-gray-900 dark:text-gray-100">
                                        Rp{' '}
                                        {contract.base_salary.toLocaleString(
                                            'id-ID',
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Kartu Uang Kompensasi PKWT (PP 35/2021) */}
                    <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-6 dark:border-indigo-900/50 dark:bg-indigo-950/20">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <span className="inline-flex items-center rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-bold text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
                                    Kepatuhan PP No. 35/2021 Pasal 15
                                </span>
                                <h3 className="mt-2 text-base font-bold text-gray-900 dark:text-gray-100">
                                    Simulasi Uang Kompensasi PKWT
                                </h3>
                                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                                    Pengusaha wajib memberikan uang kompensasi
                                    kepada pekerja PKWT saat berakhirnya masa
                                    kontrak, dihitung secara proporsional:{' '}
                                    <code>
                                        (Masa Kerja dalam Bulan / 12) &times; 1
                                        Bulan Upah
                                    </code>
                                    .
                                </p>
                            </div>

                            <div className="text-right">
                                <span className="block text-xs font-semibold text-gray-400">
                                    Estimasi Nilai Kompensasi:
                                </span>
                                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                                    Rp{' '}
                                    {contract.estimated_compensation.toLocaleString(
                                        'id-ID',
                                    )}
                                </span>
                            </div>
                        </div>

                        {contract.compensation_amount !== null && (
                            <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                                <strong>
                                    Kompensasi Telah Ditetapkan / Dibayarkan:
                                </strong>{' '}
                                Rp{' '}
                                {Number(
                                    contract.compensation_amount,
                                ).toLocaleString('id-ID')}
                            </div>
                        )}
                    </div>

                    {/* Catatan Kontrak */}
                    {contract.notes && (
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                Catatan & Ketentuan Tambahan
                            </h3>
                            <p className="mt-2 text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                                {contract.notes}
                            </p>
                        </div>
                    )}

                    {/* Riwayat Kontrak Sebelumnya */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            Riwayat Kontrak Karyawan Ini ({history.length}{' '}
                            Kontrak Lainnya)
                        </h3>

                        {history.length === 0 ? (
                            <p className="mt-3 text-xs italic text-gray-400">
                                Belum ada riwayat kontrak terdahulu untuk
                                karyawan ini.
                            </p>
                        ) : (
                            <div className="mt-4 divide-y divide-gray-100 dark:divide-gray-700/60">
                                {history.map((h) => (
                                    <div
                                        key={h.id}
                                        className="flex items-center justify-between py-3 text-xs"
                                    >
                                        <div>
                                            <span className="font-mono font-bold text-gray-900 dark:text-gray-100">
                                                {h.contract_number}
                                            </span>
                                            <span className="ml-2 text-gray-500">
                                                ({h.contract_type_label})
                                            </span>
                                            <div className="mt-0.5 text-gray-400">
                                                {h.start_date} s.d. {h.end_date}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                    h.status_variant ===
                                                    'success'
                                                        ? 'bg-emerald-100 text-emerald-800'
                                                        : 'bg-gray-100 text-gray-700'
                                                }`}
                                            >
                                                {h.status_label}
                                            </span>
                                            <Link
                                                href={route(
                                                    'contracts.show',
                                                    h.uuid,
                                                )}
                                                className="font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400"
                                            >
                                                Buka &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Perpanjangan PKWT */}
            <Modal
                show={showExtendModal}
                onClose={() => setShowExtendModal(false)}
            >
                <form onSubmit={handleExtendSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Perpanjang Kontrak Kerja PKWT
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Membuat kontrak baru urutan Ke-
                        {contract.sequence_number + 1} dan menutup kontrak lama
                        dengan status Diperpanjang.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label
                                    htmlFor="new_start_date"
                                    className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                >
                                    Tanggal Mulai Baru
                                </label>
                                <TextInput
                                    id="new_start_date"
                                    type="date"
                                    value={extendForm.data.new_start_date}
                                    onChange={(e) =>
                                        extendForm.setData(
                                            'new_start_date',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full"
                                    required
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="new_end_date"
                                    className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                >
                                    Tanggal Berakhir Baru
                                </label>
                                <TextInput
                                    id="new_end_date"
                                    type="date"
                                    value={extendForm.data.new_end_date}
                                    onChange={(e) =>
                                        extendForm.setData(
                                            'new_end_date',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="new_base_salary"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Gaji Pokok Baru (Rp)
                            </label>
                            <TextInput
                                id="new_base_salary"
                                type="number"
                                min="0"
                                value={extendForm.data.new_base_salary}
                                onChange={(e) =>
                                    extendForm.setData(
                                        'new_base_salary',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full"
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="notes"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Catatan Perpanjangan
                            </label>
                            <textarea
                                id="notes"
                                rows={3}
                                value={extendForm.data.notes}
                                onChange={(e) =>
                                    extendForm.setData('notes', e.target.value)
                                }
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowExtendModal(false)}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                        >
                            Batal
                        </button>
                        <PrimaryButton
                            disabled={extendForm.processing}
                            className="min-h-[44px]"
                        >
                            {extendForm.processing
                                ? 'Memproses...'
                                : 'Konfirmasi Perpanjangan'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Pengangkatan PKWTT Tetap */}
            <Modal
                show={showPromoteModal}
                onClose={() => setShowPromoteModal(false)}
            >
                <form onSubmit={handlePromoteSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                        Pengangkatan Menjadi Karyawan Tetap (PKWTT)
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Mengubah status hubungan kerja karyawan menjadi permanen
                        tanpa batas tanggal akhir kontrak.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label
                                htmlFor="effective_date"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Tanggal Efektif Pengangkatan
                            </label>
                            <TextInput
                                id="effective_date"
                                type="date"
                                value={promoteForm.data.effective_date}
                                onChange={(e) =>
                                    promoteForm.setData(
                                        'effective_date',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full"
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="promote_salary"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Gaji Pokok Karyawan Tetap (Rp)
                            </label>
                            <TextInput
                                id="promote_salary"
                                type="number"
                                min="0"
                                value={promoteForm.data.base_salary}
                                onChange={(e) =>
                                    promoteForm.setData(
                                        'base_salary',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full"
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="promote_notes"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Catatan Surat Keputusan (SK)
                            </label>
                            <textarea
                                id="promote_notes"
                                rows={3}
                                value={promoteForm.data.notes}
                                onChange={(e) =>
                                    promoteForm.setData('notes', e.target.value)
                                }
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowPromoteModal(false)}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={promoteForm.processing}
                            className="inline-flex min-h-[44px] items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                        >
                            {promoteForm.processing
                                ? 'Memproses...'
                                : 'Konfirmasi Angkat Tetap'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Penyelesaian Kontrak */}
            <Modal
                show={showTerminateModal}
                onClose={() => setShowTerminateModal(false)}
            >
                <form onSubmit={handleTerminateSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-rose-600 dark:text-rose-400">
                        Penyelesaian / Pengakhiran Kontrak Kerja
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Menutup status kontrak kerja dan menetapkan nilai uang
                        kompensasi PP 35/2021 yang disepakati.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div>
                            <label
                                htmlFor="term_status"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Status Pengakhiran
                            </label>
                            <select
                                id="term_status"
                                value={terminateForm.data.status}
                                onChange={(e) =>
                                    terminateForm.setData(
                                        'status',
                                        e.target.value as
                                            'completed' | 'terminated',
                                    )
                                }
                                className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 text-sm font-semibold dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            >
                                <option value="completed">
                                    Selesai Kontrak Normal (Habis Jangka Waktu)
                                </option>
                                <option value="terminated">
                                    Diakhiri Lebih Awal (Terminasi Sebelum
                                    Waktunya)
                                </option>
                            </select>
                        </div>

                        <div>
                            <label
                                htmlFor="compensation_amount"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Nilai Uang Kompensasi yang Diberikan (Rp)
                            </label>
                            <TextInput
                                id="compensation_amount"
                                type="number"
                                min="0"
                                value={terminateForm.data.compensation_amount}
                                onChange={(e) =>
                                    terminateForm.setData(
                                        'compensation_amount',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full font-bold text-indigo-600"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="term_notes"
                                className="block text-xs font-semibold text-gray-700 dark:text-gray-300"
                            >
                                Catatan Pengakhiran / Berita Acara
                            </label>
                            <textarea
                                id="term_notes"
                                rows={3}
                                value={terminateForm.data.notes}
                                onChange={(e) =>
                                    terminateForm.setData(
                                        'notes',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowTerminateModal(false)}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={terminateForm.processing}
                            className="inline-flex min-h-[44px] items-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
                        >
                            {terminateForm.processing
                                ? 'Memproses...'
                                : 'Simpan Pengakhiran Kontrak'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
