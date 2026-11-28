import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    ExistingAttendanceInfo,
    TypeOption,
} from '@/types/attendance-correction';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface Props {
    prefilledDate: string;
    existingAttendance: ExistingAttendanceInfo | null;
    types: TypeOption[];
}

export default function CorrectionCreate({
    prefilledDate,
    existingAttendance,
    types,
}: Props) {
    const { data, setData, post, processing, errors } = useForm<{
        date: string;
        correction_type: string;
        requested_clock_in_at: string;
        requested_clock_out_at: string;
        reason: string;
        attachment: File | null;
    }>({
        date: prefilledDate,
        correction_type: 'clock_in',
        requested_clock_in_at: '',
        requested_clock_out_at: '',
        reason: '',
        attachment: null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('attendance.corrections.store'));
    };

    const showClockIn =
        data.correction_type === 'clock_in' || data.correction_type === 'both';
    const showClockOut =
        data.correction_type === 'clock_out' || data.correction_type === 'both';

    return (
        <AuthenticatedLayout
            header={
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
                            Pengajuan Koreksi Absensi
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Formulir permohonan penyesuaian jam masuk dan pulang
                            kerja.
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Ajukan Koreksi Absensi" />

            <div className="py-8">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                    >
                        {/* Banner Data Tercatat Saat Ini */}
                        {existingAttendance && (
                            <div className="space-y-1 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                                <div className="font-semibold text-slate-800">
                                    Catatan Absensi Terdaftar:
                                </div>
                                <div className="flex gap-4">
                                    <span>
                                        Jam Masuk:{' '}
                                        <strong className="font-mono text-slate-900">
                                            {existingAttendance.clock_in_at ??
                                                'Belum absen'}
                                        </strong>
                                    </span>
                                    <span>
                                        Jam Pulang:{' '}
                                        <strong className="font-mono text-slate-900">
                                            {existingAttendance.clock_out_at ??
                                                'Belum absen'}
                                        </strong>
                                    </span>
                                    <span>
                                        Shift:{' '}
                                        <strong className="text-slate-900">
                                            {existingAttendance.shift_name}
                                        </strong>
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Tanggal Absensi */}
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-800">
                                Tanggal Absensi{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="date"
                                value={data.date}
                                onChange={(e) =>
                                    setData('date', e.target.value)
                                }
                                max={new Date().toISOString().split('T')[0]}
                                className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            />
                            {errors.date && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.date}
                                </p>
                            )}
                        </div>

                        {/* Jenis Koreksi */}
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-800">
                                Bagian yang Ingin Dikoreksi{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                {types.map((t) => (
                                    <label
                                        key={t.value}
                                        className={`flex cursor-pointer items-center justify-center rounded-lg border p-3 text-sm font-medium transition-colors ${
                                            data.correction_type === t.value
                                                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                                                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="correction_type"
                                            value={t.value}
                                            checked={
                                                data.correction_type === t.value
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'correction_type',
                                                    e.target.value,
                                                )
                                            }
                                            className="sr-only"
                                        />
                                        <span>{t.label}</span>
                                    </label>
                                ))}
                            </div>
                            {errors.correction_type && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.correction_type}
                                </p>
                            )}
                        </div>

                        {/* Input Jam yang Diajukan */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {showClockIn && (
                                <div>
                                    <label className="mb-1 block text-sm font-semibold text-slate-800">
                                        Jam Masuk Riil{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="time"
                                        value={data.requested_clock_in_at}
                                        onChange={(e) =>
                                            setData(
                                                'requested_clock_in_at',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required={showClockIn}
                                    />
                                    {errors.requested_clock_in_at && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.requested_clock_in_at}
                                        </p>
                                    )}
                                </div>
                            )}

                            {showClockOut && (
                                <div>
                                    <label className="mb-1 block text-sm font-semibold text-slate-800">
                                        Jam Pulang Riil{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="time"
                                        value={data.requested_clock_out_at}
                                        onChange={(e) =>
                                            setData(
                                                'requested_clock_out_at',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        required={showClockOut}
                                    />
                                    {errors.requested_clock_out_at && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.requested_clock_out_at}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Alasan Koreksi */}
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-800">
                                Alasan Koreksi{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <textarea
                                value={data.reason}
                                onChange={(e) =>
                                    setData('reason', e.target.value)
                                }
                                rows={4}
                                placeholder="Jelaskan alasan (misal: Lupa tap out karena pemadaman listrik di kantor cabang, dinas lapangan meeting klien luar kota)..."
                                className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            />
                            {errors.reason && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.reason}
                                </p>
                            )}
                        </div>

                        {/* Upload Lampiran Bukti */}
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-800">
                                Lampiran Bukti Pendukung (Opsional)
                            </label>
                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.pdf"
                                onChange={(e) =>
                                    setData(
                                        'attachment',
                                        e.target.files
                                            ? e.target.files[0]
                                            : null,
                                    )
                                }
                                className="w-full cursor-pointer text-sm text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                            <p className="mt-1 text-xs text-slate-400">
                                Format: JPG, PNG, atau PDF. Maksimal 5MB.
                            </p>
                            {errors.attachment && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.attachment}
                                </p>
                            )}
                        </div>

                        {/* Tombol Aksi */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                            <Link
                                href={route('attendance.corrections.index')}
                                className="min-h-[44px] px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-800"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-6 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
                            >
                                {processing
                                    ? 'Mengirim...'
                                    : 'Kirim Permohonan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
