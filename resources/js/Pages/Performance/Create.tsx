import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface PeriodOption {
    id: number;
    name: string;
    due_date: string;
}

interface EmployeeOption {
    id: number;
    full_name: string;
    employee_number: string;
    department: string;
    position: string;
    manager_name?: string;
}

interface PerformanceCreateProps {
    periods: PeriodOption[];
    employees: EmployeeOption[];
    defaultKpis: {
        title: string;
        description: string;
        weight: number;
        target: string;
    }[];
}

export default function PerformanceCreate({
    periods,
    employees,
    defaultKpis,
}: PerformanceCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        period_id: periods[0]?.id ? String(periods[0].id) : '',
        employee_id: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('performance.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Inisiasi Lembar Evaluasi Kinerja Karyawan
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Pilih periode evaluasi dan karyawan untuk membuat
                            lembar penilaian KPI terstandar.
                        </p>
                    </div>
                    <Link
                        href={route('performance.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Inisiasi Lembar Evaluasi" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={submit}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800"
                    >
                        <div className="space-y-6">
                            <div>
                                <InputLabel
                                    htmlFor="period_id"
                                    value="Periode Penilaian"
                                />
                                <select
                                    id="period_id"
                                    value={data.period_id}
                                    onChange={(e) =>
                                        setData('period_id', e.target.value)
                                    }
                                    className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    required
                                >
                                    {periods.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} (Batas Waktu: {p.due_date})
                                        </option>
                                    ))}
                                </select>
                                {errors.period_id && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.period_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="employee_id"
                                    value="Karyawan yang Dievaluasi"
                                />
                                <select
                                    id="employee_id"
                                    value={data.employee_id}
                                    onChange={(e) =>
                                        setData('employee_id', e.target.value)
                                    }
                                    className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    required
                                >
                                    <option value="">Pilih Karyawan...</option>
                                    {employees.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.full_name} (
                                            {emp.employee_number}) -{' '}
                                            {emp.department} / {emp.position}
                                        </option>
                                    ))}
                                </select>
                                {errors.employee_id && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.employee_id}
                                    </p>
                                )}
                            </div>

                            {/* Daftar KPI Standar Bawaan */}
                            <div className="rounded-lg border border-gray-100 bg-gray-50/70 p-4 dark:border-gray-700 dark:bg-gray-900/50">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-gray-300">
                                    Butir KPI Standar yang Akan Dimuat Otomatis
                                </h4>
                                <div className="mt-3 space-y-2">
                                    {defaultKpis.map((kpi, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-start justify-between rounded border border-gray-200/60 bg-white p-2.5 text-xs dark:border-gray-700 dark:bg-gray-800"
                                        >
                                            <div className="pr-4">
                                                <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                    {kpi.title}
                                                </div>
                                                <div className="text-gray-500">
                                                    {kpi.target}
                                                </div>
                                            </div>
                                            <span className="shrink-0 rounded bg-indigo-50 px-2 py-0.5 font-mono font-bold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                                                Bobot {kpi.weight}%
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-700">
                            <Link
                                href={route('performance.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                            >
                                Batal
                            </Link>
                            <PrimaryButton
                                disabled={processing}
                                className="min-h-[44px]"
                            >
                                {processing
                                    ? 'Memproses...'
                                    : 'Buat Lembar Evaluasi'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
