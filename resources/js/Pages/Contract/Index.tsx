import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ContractSummary } from '@/types/contract';
import { Head, Link, router } from '@inertiajs/react';

interface DepartmentOption {
    id: number;
    name: string;
}

interface PaginatedContracts {
    data: ContractSummary[];
    current_page: number;
    last_page: number;
    total: number;
}

interface ContractIndexProps {
    contracts: PaginatedContracts | ContractSummary[];
    metrics: {
        total_active_pkwt: number;
        critical_count: number;
        warning_count: number;
        notice_count: number;
    };
    departments: DepartmentOption[];
    filters: {
        urgency: string;
        department_id: string;
        status: string;
    };
}

export default function ContractIndex({
    contracts,
    metrics,
    departments,
    filters,
}: ContractIndexProps) {
    const handleFilterChange = (key: string, value: string) => {
        router.get(
            route('contracts.index'),
            { ...filters, [key]: value },
            { preserveState: true, preserveScroll: true },
        );
    };

    const paginated = Array.isArray(contracts)
        ? {
              data: contracts,
              current_page: 1,
              last_page: 1,
              total: contracts.length,
          }
        : contracts;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Pemantauan Kontrak PKWT & Pengingat Masa Habis
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Pengelolaan siklus kontrak kerja, kepatuhan PP
                            35/2021, dan kalkulasi uang kompensasi.
                        </p>
                    </div>
                    <Link
                        href={route('contracts.create')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        Daftarkan Kontrak Baru
                    </Link>
                </div>
            }
        >
            <Head title="Pemantauan Kontrak PKWT" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Kartu Metrik Urgensi */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <div
                            onClick={() =>
                                handleFilterChange('urgency', 'critical')
                            }
                            className="cursor-pointer rounded-xl border border-rose-200 bg-white p-5 shadow-sm transition hover:border-rose-400 dark:border-rose-900/50 dark:bg-gray-800"
                        >
                            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                                Kritis (&le; 30 Hari / Lewat)
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
                                    {metrics.critical_count}
                                </span>
                                <span className="text-xs text-gray-500">
                                    Karyawan
                                </span>
                            </div>
                            <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                                Segera perpanjang atau siapkan uang kompensasi
                            </p>
                        </div>

                        <div
                            onClick={() =>
                                handleFilterChange('urgency', 'warning')
                            }
                            className="cursor-pointer rounded-xl border border-amber-200 bg-white p-5 shadow-sm transition hover:border-amber-400 dark:border-amber-900/50 dark:bg-gray-800"
                        >
                            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                                Peringatan (31 - 60 Hari)
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-black text-amber-600 dark:text-amber-400">
                                    {metrics.warning_count}
                                </span>
                                <span className="text-xs text-gray-500">
                                    Karyawan
                                </span>
                            </div>
                            <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                                Siapkan evaluasi kinerja & draf adendum
                            </p>
                        </div>

                        <div
                            onClick={() =>
                                handleFilterChange('urgency', 'notice')
                            }
                            className="cursor-pointer rounded-xl border border-blue-200 bg-white p-5 shadow-sm transition hover:border-blue-400 dark:border-blue-900/50 dark:bg-gray-800"
                        >
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                Pemberitahuan (61 - 90 Hari)
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-black text-blue-600 dark:text-blue-400">
                                    {metrics.notice_count}
                                </span>
                                <span className="text-xs text-gray-500">
                                    Karyawan
                                </span>
                            </div>
                            <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                                Perencanaan alokasi headcount divisi
                            </p>
                        </div>

                        <div
                            onClick={() => handleFilterChange('urgency', '')}
                            className="cursor-pointer rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 dark:border-gray-800 dark:bg-gray-800"
                        >
                            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                Total PKWT & Probasi Aktif
                            </span>
                            <div className="mt-2 flex items-baseline justify-between">
                                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                                    {metrics.total_active_pkwt}
                                </span>
                                <span className="text-xs text-gray-500">
                                    Karyawan
                                </span>
                            </div>
                            <p className="mt-2 text-[11px] text-gray-500 dark:text-gray-400">
                                Sedang dalam ikatan masa kontrak
                            </p>
                        </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-3">
                            <select
                                value={filters.urgency}
                                onChange={(e) =>
                                    handleFilterChange(
                                        'urgency',
                                        e.target.value,
                                    )
                                }
                                className="min-h-[44px] rounded-lg border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            >
                                <option value="">
                                    Semua Tingkat Sisa Hari
                                </option>
                                <option value="critical">
                                    Kritis (&le; 30 Hari)
                                </option>
                                <option value="warning">
                                    Peringatan (31 - 60 Hari)
                                </option>
                                <option value="notice">
                                    Pemberitahuan (61 - 90 Hari)
                                </option>
                            </select>

                            <select
                                value={filters.department_id}
                                onChange={(e) =>
                                    handleFilterChange(
                                        'department_id',
                                        e.target.value,
                                    )
                                }
                                className="min-h-[44px] rounded-lg border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            >
                                <option value="">Semua Divisi</option>
                                {departments.map((dept) => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={filters.status}
                                onChange={(e) =>
                                    handleFilterChange('status', e.target.value)
                                }
                                className="min-h-[44px] rounded-lg border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                            >
                                <option value="">Semua Status Kontrak</option>
                                <option value="active">Sedang Berjalan</option>
                                <option value="renewed">Diperpanjang</option>
                                <option value="promoted">
                                    Diangkat PKWTT Tetap
                                </option>
                                <option value="completed">
                                    Selesai Kontrak
                                </option>
                                <option value="terminated">
                                    Diakhiri Lebih Awal
                                </option>
                            </select>
                        </div>

                        <div className="text-xs font-medium text-gray-500">
                            Menampilkan {paginated.total} Data Kontrak
                        </div>
                    </div>

                    {/* Table Kontrak */}
                    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-700">
                                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold">
                                            Nomor Kontrak
                                        </th>
                                        <th className="px-6 py-3 font-semibold">
                                            Karyawan
                                        </th>
                                        <th className="px-6 py-3 font-semibold">
                                            Jenis & Urutan
                                        </th>
                                        <th className="px-6 py-3 font-semibold">
                                            Masa Berlaku
                                        </th>
                                        <th className="px-6 py-3 font-semibold">
                                            Sisa Hari
                                        </th>
                                        <th className="px-6 py-3 font-semibold">
                                            Estimasi Kompensasi
                                        </th>
                                        <th className="px-6 py-3 text-right font-semibold">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {paginated.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                                            >
                                                Tidak ada data kontrak yang
                                                sesuai dengan kriteria filter.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginated.data.map((c) => (
                                            <tr
                                                key={c.id}
                                                className="transition hover:bg-gray-50 dark:hover:bg-gray-700/30"
                                            >
                                                <td className="px-6 py-4 font-mono font-bold text-gray-900 dark:text-gray-100">
                                                    {c.contract_number}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                        {c.employee.full_name}
                                                    </div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                        {
                                                            c.employee
                                                                .employee_number
                                                        }{' '}
                                                        &bull;{' '}
                                                        {
                                                            c.employee
                                                                .department_name
                                                        }
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                        {c.contract_type_label}
                                                    </div>
                                                    <span className="text-xs text-gray-500">
                                                        Kontrak Ke-
                                                        {c.sequence_number}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-xs">
                                                    <div className="text-gray-600 dark:text-gray-400">
                                                        {c.start_date} s.d.
                                                    </div>
                                                    <div className="font-bold text-gray-900 dark:text-gray-100">
                                                        {c.end_date}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {c.days_remaining !==
                                                    null ? (
                                                        <span
                                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                                                c.urgency ===
                                                                'critical'
                                                                    ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                                                    : c.urgency ===
                                                                        'warning'
                                                                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                                                      : c.urgency ===
                                                                          'notice'
                                                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                                                                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                            }`}
                                                        >
                                                            {c.days_remaining <=
                                                            0
                                                                ? 'Habis / Lewat'
                                                                : `${c.days_remaining} Hari Lagi`}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-gray-400">
                                                            Permanen / Non-aktif
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-xs font-semibold text-gray-900 dark:text-gray-100">
                                                    {c.estimated_compensation >
                                                    0
                                                        ? `Rp ${c.estimated_compensation.toLocaleString('id-ID')}`
                                                        : '-'}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Link
                                                        href={route(
                                                            'contracts.show',
                                                            c.uuid,
                                                        )}
                                                        className="inline-flex min-h-[44px] items-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                    >
                                                        Detail & Tindakan &rarr;
                                                    </Link>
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
        </AuthenticatedLayout>
    );
}
