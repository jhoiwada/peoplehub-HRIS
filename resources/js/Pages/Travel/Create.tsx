import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BusinessTripCreateProps } from '@/types/travel';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useMemo } from 'react';

export default function BusinessTripCreate({
    transportModes,
}: BusinessTripCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        origin: 'Jakarta',
        destination: '',
        departure_date: '',
        return_date: '',
        transport_mode: 'plane',
        purpose: '',
        per_diem_daily_rate: 250000,
        estimated_transport_cost: 0,
        estimated_accommodation_cost: 0,
        estimated_other_cost: 0,
        cash_advance_requested: 0,
    });

    const calculatedDays = useMemo(() => {
        if (!data.departure_date || !data.return_date) return 1;
        const start = new Date(data.departure_date);
        const end = new Date(data.return_date);
        if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start)
            return 1;
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return diffDays;
    }, [data.departure_date, data.return_date]);

    const perDiemTotal = useMemo(() => {
        return calculatedDays * (Number(data.per_diem_daily_rate) || 0);
    }, [calculatedDays, data.per_diem_daily_rate]);

    const totalEstimatedCost = useMemo(() => {
        const transport = Number(data.estimated_transport_cost) || 0;
        const accommodation = Number(data.estimated_accommodation_cost) || 0;
        const other = Number(data.estimated_other_cost) || 0;
        return perDiemTotal + transport + accommodation + other;
    }, [
        perDiemTotal,
        data.estimated_transport_cost,
        data.estimated_accommodation_cost,
        data.estimated_other_cost,
    ]);

    const formatCurrency = (val: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(val);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('business-trips.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Pengajuan Perjalanan Dinas & SPPD Baru
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Isi formulir pengajuan tugas dinas luar kota/kantor,
                            rincian biaya, dan permohonan uang muka.
                        </p>
                    </div>
                    <Link
                        href={route('business-trips.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                        Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head title="Ajukan SPPD Baru" />

            <div className="py-6">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Section 1: Informasi Pokok Penugasan */}
                        <div className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <h3 className="border-b border-gray-200 pb-3 text-lg font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                                1. Agenda & Informasi Penugasan
                            </h3>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Maksud / Judul Kegiatan Dinas{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    placeholder="Contoh: Audit Operasional Cabang Surabaya & Koordinasi Vendor"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    required
                                />
                                {errors.title && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Kota Keberangkatan{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.origin}
                                        onChange={(e) =>
                                            setData('origin', e.target.value)
                                        }
                                        placeholder="Contoh: Jakarta"
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        required
                                    />
                                    {errors.origin && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.origin}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Kota Tujuan Dinas{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.destination}
                                        onChange={(e) =>
                                            setData(
                                                'destination',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: Surabaya"
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        required
                                    />
                                    {errors.destination && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.destination}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Tanggal Berangkat{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={data.departure_date}
                                        onChange={(e) =>
                                            setData(
                                                'departure_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        required
                                    />
                                    {errors.departure_date && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.departure_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Tanggal Kembali{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={data.return_date}
                                        onChange={(e) =>
                                            setData(
                                                'return_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        required
                                    />
                                    {errors.return_date && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.return_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Moda Transportasi{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.transport_mode}
                                        onChange={(e) =>
                                            setData(
                                                'transport_mode',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    >
                                        {transportModes.map((mode) => (
                                            <option
                                                key={mode.value}
                                                value={mode.value}
                                            >
                                                {mode.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.transport_mode && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.transport_mode}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50 p-3 text-xs font-medium text-indigo-900 dark:border-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300">
                                <span>Estimasi Total Durasi Perjalanan:</span>
                                <span className="text-sm font-bold">
                                    {calculatedDays} Hari Kalender
                                </span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Rincian Tugas & Agenda Penugasan{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    rows={4}
                                    value={data.purpose}
                                    onChange={(e) =>
                                        setData('purpose', e.target.value)
                                    }
                                    placeholder="Jelaskan secara rinci target, agenda pertemuan, pihak yang ditemui, dan hasil yang diharapkan dari perjalanan dinas ini..."
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    required
                                />
                                {errors.purpose && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.purpose}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Section 2: Estimasi Anggaran & Uang Muka */}
                        <div className="space-y-4 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <h3 className="border-b border-gray-200 pb-3 text-lg font-bold text-gray-900 dark:border-gray-700 dark:text-gray-100">
                                2. Perkiraan Biaya & Permohonan Uang Muka (Cash
                                Advance)
                            </h3>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Tarif Uang Saku Harian (Per Diem)
                                    </label>
                                    <div className="relative mt-1 rounded-md shadow-sm">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                            <span className="text-gray-500 sm:text-sm">
                                                Rp
                                            </span>
                                        </div>
                                        <input
                                            type="number"
                                            min="0"
                                            step="10000"
                                            value={data.per_diem_daily_rate}
                                            onChange={(e) =>
                                                setData(
                                                    'per_diem_daily_rate',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="block w-full rounded-md border-gray-300 pl-10 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        />
                                    </div>
                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                        Total uang saku ({calculatedDays} hari):{' '}
                                        <span className="font-semibold">
                                            {formatCurrency(perDiemTotal)}
                                        </span>
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Estimasi Tiket / Bensin / Transportasi
                                    </label>
                                    <div className="relative mt-1 rounded-md shadow-sm">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                            <span className="text-gray-500 sm:text-sm">
                                                Rp
                                            </span>
                                        </div>
                                        <input
                                            type="number"
                                            min="0"
                                            step="50000"
                                            value={
                                                data.estimated_transport_cost
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'estimated_transport_cost',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="block w-full rounded-md border-gray-300 pl-10 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Estimasi Hotel / Akomodasi
                                    </label>
                                    <div className="relative mt-1 rounded-md shadow-sm">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                            <span className="text-gray-500 sm:text-sm">
                                                Rp
                                            </span>
                                        </div>
                                        <input
                                            type="number"
                                            min="0"
                                            step="50000"
                                            value={
                                                data.estimated_accommodation_cost
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'estimated_accommodation_cost',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="block w-full rounded-md border-gray-300 pl-10 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Estimasi Biaya Operasional Lainnya
                                    </label>
                                    <div className="relative mt-1 rounded-md shadow-sm">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                            <span className="text-gray-500 sm:text-sm">
                                                Rp
                                            </span>
                                        </div>
                                        <input
                                            type="number"
                                            min="0"
                                            step="25000"
                                            value={data.estimated_other_cost}
                                            onChange={(e) =>
                                                setData(
                                                    'estimated_other_cost',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="block w-full rounded-md border-gray-300 pl-10 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Ringkasan Estimasi & Permohonan Uang Muka */}
                            <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                                <div className="flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
                                    <span>Total Estimasi Biaya Dinas:</span>
                                    <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                                        {formatCurrency(totalEstimatedCost)}
                                    </span>
                                </div>

                                <div className="border-t border-slate-200 pt-3 dark:border-slate-700">
                                    <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200">
                                        Permohonan Uang Muka (Cash Advance) yang
                                        Dicairkan
                                    </label>
                                    <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">
                                        Jumlah dana yang diminta ke Finance
                                        sebelum berangkat dinas.
                                    </p>
                                    <div className="relative rounded-md shadow-sm">
                                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                            <span className="text-gray-500 sm:text-sm">
                                                Rp
                                            </span>
                                        </div>
                                        <input
                                            type="number"
                                            min="0"
                                            step="50000"
                                            value={data.cash_advance_requested}
                                            onChange={(e) =>
                                                setData(
                                                    'cash_advance_requested',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="block w-full rounded-md border-indigo-300 pl-10 text-base font-semibold focus:border-indigo-500 focus:ring-indigo-500 dark:border-indigo-700 dark:bg-gray-900 dark:text-gray-100"
                                        />
                                    </div>
                                    {errors.cash_advance_requested && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.cash_advance_requested}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex justify-end gap-3">
                            <Link
                                href={route('business-trips.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Kirim Pengajuan SPPD'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
