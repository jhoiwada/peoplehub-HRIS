import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { JobPostingSummary } from '@/types/recruitment';
import { Head, Link, router } from '@inertiajs/react';

interface DepartmentOption {
    id: number;
    name: string;
}

interface PaginatedJobs {
    data: JobPostingSummary[];
    current_page: number;
    last_page: number;
    total: number;
}

interface JobsIndexProps {
    jobs: PaginatedJobs | JobPostingSummary[];
    departments: DepartmentOption[];
    canManage: boolean;
    filters: {
        status: string;
        department_id: string;
    };
}

export default function JobsIndex({
    jobs,
    departments,
    canManage,
    filters,
}: JobsIndexProps) {
    const handleFilterChange = (key: string, value: string) => {
        router.get(
            route('recruitment.jobs.index'),
            { ...filters, [key]: value },
            { preserveState: true, preserveScroll: true },
        );
    };

    const paginated = Array.isArray(jobs)
        ? { data: jobs, current_page: 1, last_page: 1, total: jobs.length }
        : jobs;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Manajemen Rekrutmen & Lowongan Kerja (ATS)
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Pengelolaan pembukaan posisi kerja, seleksi
                            kandidat, dan konversi talenta baru ke sistem.
                        </p>
                    </div>
                    {canManage && (
                        <Link
                            href={route('recruitment.jobs.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                        >
                            Buka Lowongan Baru
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Manajemen Rekrutmen & Pelamar" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Filter Bar */}
                    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-3">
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
                                <option value="">
                                    Semua Divisi / Departemen
                                </option>
                                {departments.map((dept) => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>

                            {canManage && (
                                <select
                                    value={filters.status}
                                    onChange={(e) =>
                                        handleFilterChange(
                                            'status',
                                            e.target.value,
                                        )
                                    }
                                    className="min-h-[44px] rounded-lg border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                >
                                    <option value="">
                                        Semua Status Lowongan
                                    </option>
                                    <option value="published">
                                        Sedang Dibuka
                                    </option>
                                    <option value="closed">
                                        Sudah Ditutup
                                    </option>
                                    <option value="draft">Draf</option>
                                </select>
                            )}
                        </div>

                        <div className="text-xs font-medium text-gray-500">
                            Total: {paginated.total} Lowongan
                        </div>
                    </div>

                    {/* Job Cards Grid */}
                    {paginated.data.length === 0 ? (
                        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950/30">
                                <svg
                                    className="h-6 w-6 text-indigo-600 dark:text-indigo-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                    />
                                </svg>
                            </div>
                            <h3 className="mt-4 text-base font-bold text-gray-900 dark:text-gray-100">
                                Belum Ada Lowongan Pekerjaan
                            </h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {canManage
                                    ? 'Mulai membuka lowongan baru untuk menjaring talenta terbaik.'
                                    : 'Saat ini belum ada posisi pekerjaan yang dibuka.'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {paginated.data.map((job) => (
                                <div
                                    key={job.id}
                                    className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gray-300 dark:border-gray-800 dark:bg-gray-800"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-xs font-bold text-gray-500 dark:text-gray-400">
                                                {job.job_code}
                                            </span>
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    job.status_variant ===
                                                    'success'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                        : job.status_variant ===
                                                            'danger'
                                                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                                          : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                                }`}
                                            >
                                                {job.status_label}
                                            </span>
                                        </div>

                                        <h3 className="mt-2 text-lg font-bold text-gray-900 dark:text-gray-100">
                                            {job.title}
                                        </h3>
                                        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                            {job.department_name} &bull;{' '}
                                            {job.employment_type}
                                        </div>

                                        <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 p-3 text-xs text-gray-600 dark:bg-gray-900/50 dark:text-gray-400">
                                            <div>
                                                <span className="block font-medium text-gray-400">
                                                    Kuota:
                                                </span>
                                                <span className="font-bold text-gray-900 dark:text-gray-200">
                                                    {job.slots} Orang
                                                </span>
                                            </div>
                                            <div>
                                                <span className="block font-medium text-gray-400">
                                                    Pelamar:
                                                </span>
                                                <span className="font-bold text-indigo-600 dark:text-indigo-400">
                                                    {job.applications_count}{' '}
                                                    Kandidat
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-700/60">
                                        <span className="text-xs text-gray-400">
                                            {job.published_at
                                                ? `Dibuka: ${job.published_at}`
                                                : 'Belum dibuka'}
                                        </span>
                                        <Link
                                            href={route(
                                                'recruitment.jobs.show',
                                                job.uuid,
                                            )}
                                            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                                        >
                                            Rincian &rarr;
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
