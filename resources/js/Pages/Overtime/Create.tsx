import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useMemo } from 'react';

function calculateMultiplierClient(
    durationMinutes: number,
    isHoliday: boolean,
): number {
    if (durationMinutes <= 0) return 0;
    const hours = durationMinutes / 60;

    if (!isHoliday) {
        if (hours <= 1) return hours * 1.5;
        return 1.5 + (hours - 1) * 2;
    }

    if (hours <= 8) return hours * 2;
    if (hours <= 9) return 16 + (hours - 8) * 3;
    return 16 + 3 + (hours - 9) * 4;
}

export default function OvertimeCreate() {
    const { data, setData, post, processing, errors } = useForm<{
        date: string;
        start_time: string;
        end_time: string;
        is_holiday: boolean;
        compensation_type: string;
        reason: string;
    }>({
        date: new Date().toISOString().split('T')[0],
        start_time: '18:00',
        end_time: '21:00',
        is_holiday: false,
        compensation_type: 'paid',
        reason: '',
    });

    // Auto-detect weekend when date changes
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setData('date', val);
        if (val) {
            const dayOfWeek = new Date(val).getDay();
            setData('is_holiday', dayOfWeek === 0 || dayOfWeek === 6);
        }
    };

    // Calculate duration and multiplier preview
    const { durationMinutes, durationHours, multiplierHours } = useMemo(() => {
        if (!data.start_time || !data.end_time || !data.date) {
            return { durationMinutes: 0, durationHours: 0, multiplierHours: 0 };
        }

        const start = new Date(`${data.date}T${data.start_time}`);
        const end = new Date(`${data.date}T${data.end_time}`);
        const diffMs = end.getTime() - start.getTime();

        if (diffMs <= 0) {
            return { durationMinutes: 0, durationHours: 0, multiplierHours: 0 };
        }

        const min = Math.round(diffMs / 60000);
        const hrs = Math.round((min / 60) * 10) / 10;
        const mult =
            Math.round(calculateMultiplierClient(min, data.is_holiday) * 100) /
            100;

        return {
            durationMinutes: min,
            durationHours: hrs,
            multiplierHours: mult,
        };
    }, [data.date, data.start_time, data.end_time, data.is_holiday]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('overtime.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                        Ajukan Surat Perintah Lembur (SPL)
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        Pencatatan jam lembur dan kalkulasi hak kompensasi
                        tambahan
                    </p>
                </div>
            }
        >
            <Head title="Ajukan Surat Perintah Lembur" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8"
                    >
                        {/* Date & Holiday Toggle */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                    Tanggal Pelaksanaan{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.date}
                                    onChange={handleDateChange}
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                />
                                {errors.date && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.date}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-end pb-2">
                                <label className="inline-flex cursor-pointer items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={data.is_holiday}
                                        onChange={(e) =>
                                            setData(
                                                'is_holiday',
                                                e.target.checked,
                                            )
                                        }
                                        className="rounded border-slate-300 text-indigo-600 shadow-sm focus:ring-indigo-500"
                                    />
                                    <span className="text-xs text-slate-700 dark:text-slate-300">
                                        Lembur pada Hari Libur / Akhir Pekan
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* Start & End Times */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                    Jam Mulai Lembur{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="time"
                                    value={data.start_time}
                                    onChange={(e) =>
                                        setData('start_time', e.target.value)
                                    }
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                />
                                {errors.start_time && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.start_time}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                    Jam Selesai Lembur{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="time"
                                    value={data.end_time}
                                    onChange={(e) =>
                                        setData('end_time', e.target.value)
                                    }
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                />
                                {errors.end_time && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.end_time}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Interactive Overtime Multiplier Preview */}
                        <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4 text-xs dark:border-indigo-900 dark:bg-indigo-950/30">
                            <div className="font-semibold text-indigo-900 dark:text-indigo-200">
                                Kalkulasi Pengali Upah Lembur (Kepmenakertrans
                                102/2004):
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-center">
                                <div className="shadow-xs rounded-lg bg-white p-2.5 dark:bg-slate-800">
                                    <div className="text-[11px] text-slate-500">
                                        Durasi Riil Lembur
                                    </div>
                                    <div className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                                        {durationHours} jam ({durationMinutes}{' '}
                                        menit)
                                    </div>
                                </div>
                                <div className="shadow-xs rounded-lg bg-white p-2.5 dark:bg-slate-800">
                                    <div className="text-[11px] text-slate-500">
                                        Jam Pengali Kompensasi
                                    </div>
                                    <div className="mt-0.5 font-mono text-base font-bold text-indigo-700 dark:text-indigo-400">
                                        {multiplierHours} jam pengali
                                    </div>
                                </div>
                            </div>
                            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                                {data.is_holiday
                                    ? 'Tarif libur: 8 jam pertama x 2.0, jam ke-9 x 3.0, jam ke-10+ x 4.0.'
                                    : 'Tarif hari kerja: Jam pertama x 1.5, jam berikutnya x 2.0.'}
                            </p>
                        </div>

                        {/* Compensation Type */}
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Bentuk Kompensasi{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                    <input
                                        type="radio"
                                        name="compensation_type"
                                        value="paid"
                                        checked={
                                            data.compensation_type === 'paid'
                                        }
                                        onChange={(e) =>
                                            setData(
                                                'compensation_type',
                                                e.target.value,
                                            )
                                        }
                                        className="text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <div>
                                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            Uang Lembur (Dibayar)
                                        </div>
                                        <div className="text-[11px] text-slate-500">
                                            Dihitung dan dibayarkan pada periode
                                            penggajian bulanan
                                        </div>
                                    </div>
                                </label>

                                <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                    <input
                                        type="radio"
                                        name="compensation_type"
                                        value="compensatory_off"
                                        checked={
                                            data.compensation_type ===
                                            'compensatory_off'
                                        }
                                        onChange={(e) =>
                                            setData(
                                                'compensation_type',
                                                e.target.value,
                                            )
                                        }
                                        className="text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <div>
                                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            Cuti Pengganti
                                        </div>
                                        <div className="text-[11px] text-slate-500">
                                            Dikonversi menjadi hak hari libur
                                            pengganti
                                        </div>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Reason / Task Description */}
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Uraian Tugas & Alasan Lembur{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <textarea
                                rows={3}
                                value={data.reason}
                                onChange={(e) =>
                                    setData('reason', e.target.value)
                                }
                                placeholder="Jelaskan secara spesifik deliverable atau pekerjaan mendesak yang diselesaikan pada jam lembur..."
                                className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                            />
                            {errors.reason && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.reason}
                                </p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-6 dark:border-slate-700">
                            <Link
                                href={route('overtime.index')}
                                className="flex min-h-[44px] items-center rounded-lg px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing || durationMinutes <= 0}
                                className={`flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition ${
                                    processing || durationMinutes <= 0
                                        ? 'cursor-not-allowed bg-indigo-400'
                                        : 'bg-indigo-600 shadow-sm hover:bg-indigo-700'
                                }`}
                            >
                                {processing
                                    ? 'Menyimpan SPL...'
                                    : 'Kirim Pengajuan SPL'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
