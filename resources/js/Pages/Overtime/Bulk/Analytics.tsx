import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BulkOvertimeAnalyticsData } from '@/types/bulkOvertime';
import { Head, Link, router } from '@inertiajs/react';

interface Props {
    analytics: BulkOvertimeAnalyticsData;
    current_year: number;
    available_years: number[];
}

export default function Analytics({
    analytics,
    current_year,
    available_years,
}: Props) {
    const handleYearChange = (year: number) => {
        router.get(
            route('overtime.bulk.analytics'),
            { year },
            { preserveState: true },
        );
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
                            <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                                Analitik & Pagu Anggaran
                            </span>
                        </div>
                        <h2 className="mt-1 text-2xl font-bold text-gray-900">
                            Dasbor Pagu & Lembur Massal
                        </h2>
                        <p className="text-sm text-gray-600">
                            Pemantauan kuota jam lembur proyek, utilitas
                            anggaran divisi, dan peringatan batas pagu.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 shadow-sm">
                            <label className="text-xs font-bold text-gray-700">
                                Tahun:
                            </label>
                            <select
                                value={current_year}
                                onChange={(e) =>
                                    handleYearChange(Number(e.target.value))
                                }
                                className="cursor-pointer border-none bg-transparent p-0 text-sm font-semibold text-gray-900 focus:ring-0"
                            >
                                {available_years.map((y) => (
                                    <option key={y} value={y}>
                                        {y}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <Link
                            href={route('overtime.bulk.index')}
                            className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                        >
                            Daftar SPL
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Analitik Pagu Lembur Massal" />

            <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
                {/* Kartu Ringkasan Metrik */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Total SPL
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-gray-900">
                            {analytics.total_orders}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            diterbitkan
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-indigo-600">
                            Karyawan Bertugas
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-indigo-700">
                            {analytics.total_employees_assigned}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            penugasan kumulatif
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-emerald-600">
                            Total Jam Lembur
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                            {analytics.total_hours}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            jam lembur efektif
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-purple-600">
                            Total Beban Biaya
                        </p>
                        <p className="mt-2 truncate text-lg font-extrabold text-purple-700">
                            {formatCurrency(analytics.total_estimated_cost)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            estimasi upah
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-amber-600">
                            Mendekati Pagu (&gt;80%)
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-amber-700">
                            {analytics.near_budget_count}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            proyek perlu dipantau
                        </p>
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <p className="text-xs font-medium uppercase tracking-wider text-rose-600">
                            Melebihi Pagu (&gt;100%)
                        </p>
                        <p className="mt-1 text-2xl font-extrabold text-rose-700">
                            {analytics.over_budget_count}
                        </p>
                        <p className="mt-0.5 text-[11px] text-gray-500">
                            proyek over budget
                        </p>
                    </div>
                </div>

                {/* Pemantauan Pagu Kuota Proyek */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between border-b pb-3">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">
                                Utilitas Pagu Kuota Jam Lembur Proyek
                            </h3>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Realisasi pemakaian jam kerja lembur terhadap
                                pagu batas kuota yang disetujui
                            </p>
                        </div>
                    </div>

                    {analytics.projects.length === 0 ? (
                        <div className="py-8 text-center text-sm text-gray-500">
                            Belum ada proyek lembur dengan pagu anggaran
                            terdaftar.
                        </div>
                    ) : (
                        <div className="space-y-5">
                            {analytics.projects.map((p) => {
                                const isOver = p.utilization_pct >= 100;
                                const isNear =
                                    p.utilization_pct >= 80 && !isOver;
                                return (
                                    <div
                                        key={p.id}
                                        className="space-y-2 rounded-xl border border-gray-200 bg-gray-50/75 p-4"
                                    >
                                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <span className="font-mono text-xs font-bold text-indigo-700">
                                                    [{p.code}]
                                                </span>{' '}
                                                <span className="text-sm font-bold text-gray-900">
                                                    {p.name}
                                                </span>
                                                <span className="ml-2 text-xs text-gray-500">
                                                    ({p.department_name})
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-gray-600">
                                                    Terpakai:{' '}
                                                    <span className="font-bold text-gray-900">
                                                        {p.used_hours}
                                                    </span>{' '}
                                                    / {p.budget_hours} Jam
                                                </span>
                                                <span
                                                    className={`rounded px-2 py-0.5 text-xs font-extrabold ${
                                                        isOver
                                                            ? 'border border-rose-200 bg-rose-100 text-rose-800'
                                                            : isNear
                                                              ? 'border border-amber-200 bg-amber-100 text-amber-800'
                                                              : 'border border-emerald-200 bg-emerald-100 text-emerald-800'
                                                    }`}
                                                >
                                                    {p.utilization_pct}%
                                                </span>
                                            </div>
                                        </div>

                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
                                            <div
                                                className={`h-2.5 rounded-full transition-all duration-500 ${
                                                    isOver
                                                        ? 'bg-rose-600'
                                                        : isNear
                                                          ? 'bg-amber-500'
                                                          : 'bg-emerald-500'
                                                }`}
                                                style={{
                                                    width: `${Math.min(100, p.utilization_pct)}%`,
                                                }}
                                            />
                                        </div>

                                        <div className="flex justify-between pt-0.5 text-[11px] text-gray-500">
                                            <span>
                                                Sisa Kuota:{' '}
                                                <strong className="text-gray-700">
                                                    {p.remaining_hours} Jam
                                                </strong>
                                            </span>
                                            {isOver && (
                                                <span className="font-bold text-rose-600">
                                                    Peringatan: Pagu kuota jam
                                                    lembur telah terlampaui!
                                                </span>
                                            )}
                                            {isNear && (
                                                <span className="font-semibold text-amber-600">
                                                    Perhatian: Kuota jam lembur
                                                    tersisa kurang dari 20%.
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Agregasi Distribusi Lembur per Departemen */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">
                                Distribusi Lembur Massal per Departemen
                            </h3>
                            <p className="mt-0.5 text-xs text-gray-500">
                                Rincian beban kerja lembur dan estimasi biaya
                                per divisi kerja
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-700">
                                <tr>
                                    <th className="px-6 py-3.5">Departemen</th>
                                    <th className="px-6 py-3.5">Jumlah SPL</th>
                                    <th className="px-6 py-3.5">
                                        Karyawan Bertugas
                                    </th>
                                    <th className="px-6 py-3.5">
                                        Total Jam Lembur
                                    </th>
                                    <th className="px-6 py-3.5">
                                        Estimasi Beban Biaya
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {analytics.departments.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-6 py-8 text-center text-sm text-gray-500"
                                        >
                                            Belum ada data lembur per departemen
                                            pada tahun terpilih.
                                        </td>
                                    </tr>
                                ) : (
                                    analytics.departments.map((dept) => (
                                        <tr
                                            key={dept.department_id}
                                            className="transition-colors hover:bg-gray-50/75"
                                        >
                                            <td className="whitespace-nowrap px-6 py-4 font-bold text-gray-900">
                                                {dept.department_name}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-gray-700">
                                                {dept.order_count} Dokumen
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 font-medium text-indigo-700">
                                                {dept.employee_count} Orang
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 font-bold text-gray-900">
                                                {dept.total_hours} Jam
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 font-bold text-purple-700">
                                                {formatCurrency(
                                                    dept.total_cost,
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
