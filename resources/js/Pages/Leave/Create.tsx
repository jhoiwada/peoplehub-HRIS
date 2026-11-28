import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { LeaveCreateProps, LeaveTypeItem } from '@/types/leave';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useMemo } from 'react';

function calculateBusinessDays(
    startDateStr: string,
    endDateStr: string,
    isCalendarDays: boolean,
): number {
    if (!startDateStr || !endDateStr) return 0;
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);
    if (end < start) return 0;

    let count = 0;
    const cur = new Date(start);
    while (cur <= end) {
        const dayOfWeek = cur.getDay(); // 0: Sunday, 6: Saturday
        if (isCalendarDays || (dayOfWeek !== 0 && dayOfWeek !== 6)) {
            count++;
        }
        cur.setDate(cur.getDate() + 1);
    }
    return Math.max(1, count);
}

export default function LeaveCreate({
    leaveTypes,
    annualBalance,
}: LeaveCreateProps) {
    const { data, setData, post, processing, errors } = useForm<{
        leave_type_id: string;
        start_date: string;
        end_date: string;
        reason: string;
        attachment: File | null;
    }>({
        leave_type_id: leaveTypes.length > 0 ? String(leaveTypes[0].id) : '',
        start_date: '',
        end_date: '',
        reason: '',
        attachment: null,
    });

    const selectedType: LeaveTypeItem | undefined = useMemo(() => {
        return leaveTypes.find((lt) => String(lt.id) === data.leave_type_id);
    }, [leaveTypes, data.leave_type_id]);

    const isCalendarDays = selectedType?.code === 'MATERNITY';

    const calculatedDays = useMemo(() => {
        return calculateBusinessDays(
            data.start_date,
            data.end_date,
            isCalendarDays,
        );
    }, [data.start_date, data.end_date, isCalendarDays]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('leave.store'));
    };

    const remainingAnnual = annualBalance?.remaining_days ?? 0;
    const isOverBalance = Boolean(
        selectedType?.deducts_annual_balance &&
        calculatedDays > remainingAnnual,
    );

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                        Ajukan Permohonan Cuti
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        Isi rincian tanggal dan alasan permohonan izin kerja
                    </p>
                </div>
            }
        >
            <Head title="Ajukan Permohonan Cuti" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8"
                    >
                        {/* Leave Type Selection */}
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Jenis Cuti / Izin{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <select
                                value={data.leave_type_id}
                                onChange={(e) =>
                                    setData('leave_type_id', e.target.value)
                                }
                                className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                            >
                                {leaveTypes.map((lt) => (
                                    <option key={lt.id} value={lt.id}>
                                        {lt.name} (
                                        {lt.is_paid ? 'Berbayar' : 'Tanpa Gaji'}{' '}
                                        - Maks {lt.days_allowed} hari)
                                    </option>
                                ))}
                            </select>
                            {errors.leave_type_id && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.leave_type_id}
                                </p>
                            )}

                            {/* Annual Balance Notice if Selected */}
                            {selectedType?.deducts_annual_balance && (
                                <div className="mt-3 flex items-center justify-between rounded-lg border border-indigo-100 bg-indigo-50 p-3 text-xs dark:border-indigo-900 dark:bg-indigo-950/30">
                                    <span className="text-indigo-900 dark:text-indigo-200">
                                        Sisa kuota hak cuti tahunan Anda saat
                                        ini:
                                    </span>
                                    <span className="font-mono text-sm font-bold text-indigo-700 dark:text-indigo-400">
                                        {remainingAnnual} hari
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Date Range Inputs */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                    Tanggal Mulai{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.start_date}
                                    onChange={(e) =>
                                        setData('start_date', e.target.value)
                                    }
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                />
                                {errors.start_date && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.start_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                    Tanggal Selesai{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.end_date}
                                    min={data.start_date}
                                    onChange={(e) =>
                                        setData('end_date', e.target.value)
                                    }
                                    className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                />
                                {errors.end_date && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.end_date}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Estimated Working Days Preview */}
                        {data.start_date && data.end_date && (
                            <div
                                className={`flex items-center justify-between rounded-lg border p-4 text-xs ${
                                    isOverBalance
                                        ? 'border-rose-200 bg-rose-50 text-rose-900'
                                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-600 dark:bg-slate-700/40 dark:text-slate-300'
                                }`}
                            >
                                <div>
                                    <span className="font-semibold">
                                        Estimasi Hari Diambil:{' '}
                                    </span>
                                    <span>
                                        {calculatedDays} hari{' '}
                                        {isCalendarDays
                                            ? 'kalender'
                                            : 'kerja (Senin s/d Jumat)'}
                                    </span>
                                </div>
                                {isOverBalance && (
                                    <span className="font-bold text-rose-600">
                                        Melebihi sisa kuota ({remainingAnnual}{' '}
                                        hari)!
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Reason Textarea */}
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Alasan Permohonan Cuti{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <textarea
                                rows={3}
                                value={data.reason}
                                onChange={(e) =>
                                    setData('reason', e.target.value)
                                }
                                placeholder="Jelaskan keperluan cuti dan rencana serah terima tugas pekerjaan..."
                                className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                            />
                            {errors.reason && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.reason}
                                </p>
                            )}
                        </div>

                        {/* Attachment Upload (Required for Sick Leave, Optional for Others) */}
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                Berkas Dokumen Pendukung{' '}
                                {selectedType?.requires_attachment ? (
                                    <span className="text-rose-500">
                                        * (Wajib untuk {selectedType.name})
                                    </span>
                                ) : (
                                    <span className="font-normal text-slate-400">
                                        (Opsional)
                                    </span>
                                )}
                            </label>
                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) =>
                                    setData(
                                        'attachment',
                                        e.target.files
                                            ? e.target.files[0]
                                            : null,
                                    )
                                }
                                className="w-full text-xs text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100"
                            />
                            <p className="mt-1 text-[11px] text-slate-500">
                                Format yang diterima: PDF, JPG, atau PNG
                                (Maksimal 5MB).
                            </p>
                            {errors.attachment && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.attachment}
                                </p>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-6 dark:border-slate-700">
                            <Link
                                href={route('leave.index')}
                                className="flex min-h-[44px] items-center rounded-lg px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing || isOverBalance}
                                className={`flex min-h-[44px] items-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition ${
                                    processing || isOverBalance
                                        ? 'cursor-not-allowed bg-indigo-400'
                                        : 'bg-indigo-600 shadow-sm hover:bg-indigo-700'
                                }`}
                            >
                                {processing
                                    ? 'Mengirim Pengajuan...'
                                    : 'Kirim Pengajuan Cuti'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
