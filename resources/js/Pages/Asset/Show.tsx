import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AssetCondition, AssetDetail } from '@/types/asset';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface EmployeeOption {
    id: number;
    label: string;
}

interface AssetShowProps {
    asset: AssetDetail;
    canManage: boolean;
    isOwner: boolean;
    activeEmployees: EmployeeOption[];
}

export default function AssetShow({
    asset,
    canManage,
    activeEmployees,
}: AssetShowProps) {
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [showReturnModal, setShowReturnModal] = useState(false);

    // Form Serah Terima
    const assignForm = useForm({
        employee_id: activeEmployees[0]?.id
            ? String(activeEmployees[0].id)
            : '',
        assigned_date: '',
        assignment_notes: '',
    });

    // Form Pengembalian
    const returnForm = useForm({
        return_condition: asset.condition ?? 'good',
        returned_date: '',
        return_notes: '',
    });

    const handleAssignSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        assignForm.post(route('assets.assign', asset.uuid), {
            onSuccess: () => setShowAssignModal(false),
        });
    };

    const handleReturnSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        returnForm.post(route('assets.return', asset.uuid), {
            onSuccess: () => setShowReturnModal(false),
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
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                                {asset.asset_code}
                            </span>
                            <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    asset.status_variant === 'success'
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                        : asset.status_variant === 'info'
                                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                                          : asset.status_variant === 'warning'
                                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                                            : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                                }`}
                            >
                                {asset.status_label}
                            </span>
                        </div>
                        <h2 className="mt-1 text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            {asset.name}
                        </h2>
                    </div>

                    <Link
                        href={route('assets.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali ke Inventaris
                    </Link>
                </div>
            }
        >
            <Head title={`Aset - ${asset.asset_code}`} />

            <div className="py-8">
                <div className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Status Pemegang Saat Ini & Aksi */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Pemegang Aset Saat Ini
                                </span>
                                {asset.current_holder ? (
                                    <div className="mt-1">
                                        <div className="text-base font-bold text-gray-900 dark:text-gray-100">
                                            {asset.current_holder.full_name}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {
                                                asset.current_holder
                                                    .employee_number
                                            }{' '}
                                            &bull;{' '}
                                            {asset.current_holder.department} -{' '}
                                            {asset.current_holder.position}
                                        </div>
                                        <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                                            Dipinjamkan sejak:{' '}
                                            <span className="font-semibold">
                                                {asset.assigned_date}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-1 text-sm font-semibold text-gray-500 dark:text-gray-400">
                                        Aset saat ini tersimpan di gudang /
                                        inventaris dan siap diserahterimakan.
                                    </div>
                                )}
                            </div>

                            {canManage && (
                                <div className="flex items-center gap-3">
                                    {asset.status === 'available' && (
                                        <PrimaryButton
                                            onClick={() =>
                                                setShowAssignModal(true)
                                            }
                                            className="min-h-[44px]"
                                        >
                                            Serah Terima ke Karyawan
                                        </PrimaryButton>
                                    )}

                                    {asset.status === 'assigned' && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowReturnModal(true)
                                            }
                                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-800 shadow-sm transition hover:bg-amber-50 dark:border-amber-700 dark:bg-gray-800 dark:text-amber-300"
                                        >
                                            Proses Pengembalian Aset
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Spesifikasi Teknis & Data Perolehan */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                            Spesifikasi & Identitas Barang
                        </h3>

                        <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-3">
                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Kategori
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {asset.category_label}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Merek / Model
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {asset.brand ?? '-'}{' '}
                                    {asset.model && `(${asset.model})`}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Nomor Seri (Serial No)
                                </dt>
                                <dd className="mt-1 font-mono text-sm font-bold text-gray-900 dark:text-gray-100">
                                    {asset.serial_number ?? '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Kondisi Fisik Terkini
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {asset.condition_label}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Tanggal Pembelian
                                </dt>
                                <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">
                                    {asset.purchase_date ?? '-'}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Harga Perolehan
                                </dt>
                                <dd className="mt-1 font-mono text-sm font-bold text-gray-900 dark:text-gray-100">
                                    {formatCurrency(asset.purchase_cost)}
                                </dd>
                            </div>
                        </dl>

                        {asset.notes && (
                            <div className="mt-6 border-t border-gray-100 pt-4 dark:border-gray-700">
                                <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                    Catatan Inventaris
                                </dt>
                                <dd className="mt-1 text-sm text-gray-700 dark:text-gray-300">
                                    {asset.notes}
                                </dd>
                            </div>
                        )}
                    </div>

                    {/* Riwayat Peminjaman & Serah Terima (Custody Chain) */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                            Riwayat Serah Terima & Pemakai Aset
                        </h3>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Rekam jejak seluruh karyawan yang pernah memegang
                            aset ini secara kronologis.
                        </p>

                        <div className="mt-4 overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-left text-xs dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-900/50">
                                    <tr>
                                        <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                            Karyawan Pemakai
                                        </th>
                                        <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                            Tanggal Serah Terima
                                        </th>
                                        <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                            Tanggal Pengembalian
                                        </th>
                                        <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                            Kondisi Awal / Kembali
                                        </th>
                                        <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                            Admin PIC
                                        </th>
                                        <th className="px-4 py-3 font-bold uppercase text-gray-500">
                                            Catatan
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {asset.assignments.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-4 py-6 text-center text-gray-400"
                                            >
                                                Belum ada riwayat peminjaman
                                                untuk aset ini.
                                            </td>
                                        </tr>
                                    ) : (
                                        asset.assignments.map((asg) => (
                                            <tr key={asg.id}>
                                                <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900 dark:text-gray-100">
                                                    {asg.employee_name}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                                                    {asg.assigned_date}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                                                    {asg.returned_date ?? (
                                                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                                                            Masih Dipinjam
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 capitalize text-gray-700 dark:text-gray-300">
                                                    {asg.initial_condition}{' '}
                                                    {asg.return_condition
                                                        ? `\u2192 ${asg.return_condition}`
                                                        : ''}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                                                    {asg.assigned_by_name}
                                                </td>
                                                <td className="px-4 py-3 text-gray-500">
                                                    {asg.return_notes ??
                                                        asg.assignment_notes ??
                                                        '-'}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Serah Terima ke Karyawan */}
            <Modal
                show={showAssignModal}
                onClose={() => setShowAssignModal(false)}
            >
                <form onSubmit={handleAssignSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Serah Terima Aset ke Karyawan
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Pilih karyawan yang akan menerima dan memegang
                        inventaris barang ini.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel
                                htmlFor="employee_id"
                                value="Karyawan Penerima"
                            />
                            <select
                                id="employee_id"
                                value={assignForm.data.employee_id}
                                onChange={(e) =>
                                    assignForm.setData(
                                        'employee_id',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 text-sm font-semibold dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                required
                            >
                                {activeEmployees.map((emp) => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="assigned_date"
                                value="Tanggal Serah Terima (Kosongkan untuk hari ini)"
                            />
                            <TextInput
                                id="assigned_date"
                                type="date"
                                value={assignForm.data.assigned_date}
                                onChange={(e) =>
                                    assignForm.setData(
                                        'assigned_date',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="assignment_notes"
                                value="Catatan Serah Terima (Aksesoris/Kelengkapan)"
                            />
                            <textarea
                                id="assignment_notes"
                                rows={3}
                                value={assignForm.data.assignment_notes}
                                onChange={(e) =>
                                    assignForm.setData(
                                        'assignment_notes',
                                        e.target.value,
                                    )
                                }
                                placeholder="Diserahkan bersama charger laptop, mouse wireless, dan tas laptop..."
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowAssignModal(false)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Batal
                        </button>
                        <PrimaryButton
                            disabled={assignForm.processing}
                            className="min-h-[44px]"
                        >
                            {assignForm.processing
                                ? 'Menyimpan...'
                                : 'Konfirmasi Serah Terima'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>

            {/* Modal Pengembalian Aset */}
            <Modal
                show={showReturnModal}
                onClose={() => setShowReturnModal(false)}
            >
                <form onSubmit={handleReturnSubmit} className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                        Proses Pengembalian Aset ke Kantor
                    </h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Verifikasi kondisi fisik barang saat dikembalikan oleh
                        karyawan.
                    </p>

                    <div className="mt-4 space-y-4">
                        <div>
                            <InputLabel
                                htmlFor="return_condition"
                                value="Kondisi Fisik Saat Pengembalian"
                            />
                            <select
                                id="return_condition"
                                value={returnForm.data.return_condition}
                                onChange={(e) =>
                                    returnForm.setData(
                                        'return_condition',
                                        e.target.value as AssetCondition,
                                    )
                                }
                                className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 text-sm font-semibold dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                required
                            >
                                <option value="good">
                                    Bagus / Prima (Normal)
                                </option>
                                <option value="fair">
                                    Cukup (Ada goresan pemakaian)
                                </option>
                                <option value="damaged">
                                    Rusak (Perlu Servis / Perbaikan)
                                </option>
                            </select>
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="returned_date"
                                value="Tanggal Pengembalian (Kosongkan untuk hari ini)"
                            />
                            <TextInput
                                id="returned_date"
                                type="date"
                                value={returnForm.data.returned_date}
                                onChange={(e) =>
                                    returnForm.setData(
                                        'returned_date',
                                        e.target.value,
                                    )
                                }
                                className="mt-1 block w-full"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="return_notes"
                                value="Catatan Pemeriksaan Barang"
                            />
                            <textarea
                                id="return_notes"
                                rows={3}
                                value={returnForm.data.return_notes}
                                onChange={(e) =>
                                    returnForm.setData(
                                        'return_notes',
                                        e.target.value,
                                    )
                                }
                                placeholder="Kondisi baterai normal, adaptor lengkap, tidak ada cacat fisik..."
                                className="mt-1 block w-full rounded-lg border-gray-300 text-sm text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => setShowReturnModal(false)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Batal
                        </button>
                        <PrimaryButton
                            disabled={returnForm.processing}
                            className="min-h-[44px]"
                        >
                            {returnForm.processing
                                ? 'Menyimpan...'
                                : 'Konfirmasi Pengembalian'}
                        </PrimaryButton>
                    </div>
                </form>
            </Modal>
        </AuthenticatedLayout>
    );
}
