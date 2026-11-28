import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ApplicationSummary, JobPostingDetail } from '@/types/recruitment';
import { Head, Link, useForm } from '@inertiajs/react';

interface JobShowProps {
    job: JobPostingDetail;
    applications: ApplicationSummary[];
    canManage: boolean;
}

export default function JobShow({
    job,
    applications,
    canManage,
}: JobShowProps) {
    const statusForm = useForm({
        status: job.status === 'published' ? 'closed' : 'published',
    });

    const handleToggleStatus = () => {
        statusForm.post(route('recruitment.jobs.status', job.uuid));
    };

    const stageCounts: Record<string, number> = {
        applied: 0,
        screening: 0,
        hr_interview: 0,
        user_interview: 0,
        offering: 0,
        hired: 0,
        rejected: 0,
    };

    applications.forEach((app) => {
        if (stageCounts[app.current_stage] !== undefined) {
            stageCounts[app.current_stage]++;
        }
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-gray-500 dark:text-gray-400">
                                {job.job_code}
                            </span>
                            <span
                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                    job.status_variant === 'success'
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                        : job.status_variant === 'danger'
                                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                          : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                }`}
                            >
                                {job.status_label}
                            </span>
                        </div>
                        <h2 className="mt-1 text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            {job.title}
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {job.is_open && (
                            <Link
                                href={route('recruitment.jobs.apply', job.uuid)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                            >
                                Formulir Lamaran &rarr;
                            </Link>
                        )}
                        {canManage && (
                            <button
                                type="button"
                                onClick={handleToggleStatus}
                                disabled={statusForm.processing}
                                className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold shadow-sm transition ${
                                    job.status === 'published'
                                        ? 'border-rose-300 bg-white text-rose-700 hover:bg-rose-50 dark:border-rose-700 dark:bg-gray-800 dark:text-rose-400'
                                        : 'border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50 dark:border-emerald-700 dark:bg-gray-800 dark:text-emerald-400'
                                }`}
                            >
                                {job.status === 'published'
                                    ? 'Tutup Lowongan'
                                    : 'Buka Lowongan'}
                            </button>
                        )}
                        <Link
                            href={route('recruitment.jobs.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                        >
                            Kembali
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Lowongan: ${job.title}`} />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan Parameter Posisi */}
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-semibold text-gray-400">
                                Divisi
                            </span>
                            <div className="mt-1 text-base font-bold text-gray-900 dark:text-gray-100">
                                {job.department_name}
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-semibold text-gray-400">
                                Bentuk Kerja
                            </span>
                            <div className="mt-1 text-base font-bold text-gray-900 dark:text-gray-100">
                                {job.employment_type}
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-semibold text-gray-400">
                                Kuota Lowongan
                            </span>
                            <div className="mt-1 text-base font-bold text-gray-900 dark:text-gray-100">
                                {job.slots} Orang
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-semibold text-gray-400">
                                Total Pelamar
                            </span>
                            <div className="mt-1 text-base font-bold text-indigo-600 dark:text-indigo-400">
                                {applications.length} Kandidat
                            </div>
                        </div>
                    </div>

                    {/* Deskripsi & Kualifikasi */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                Uraian Tugas & Tanggung Jawab
                            </h3>
                            <div className="mt-3 whitespace-pre-line text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                                {job.job_description}
                            </div>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                Kualifikasi & Keahlian yang Dibutuhkan
                            </h3>
                            <div className="mt-3 whitespace-pre-line text-xs leading-relaxed text-gray-600 dark:text-gray-400">
                                {job.requirements}
                            </div>
                        </div>
                    </div>

                    {/* Pipeline Tahapan Pelamar (Hanya HR Admin) */}
                    {canManage && (
                        <div className="space-y-4">
                            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
                                Pipeline Tahapan Rekrutmen (
                                {applications.length} Kandidat)
                            </h3>

                            {/* Stage Counters Bar */}
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                                {[
                                    {
                                        key: 'applied',
                                        label: 'Masuk',
                                        count: stageCounts.applied,
                                    },
                                    {
                                        key: 'screening',
                                        label: 'Screening',
                                        count: stageCounts.screening,
                                    },
                                    {
                                        key: 'hr_interview',
                                        label: 'Interview HR',
                                        count: stageCounts.hr_interview,
                                    },
                                    {
                                        key: 'user_interview',
                                        label: 'Interview User',
                                        count: stageCounts.user_interview,
                                    },
                                    {
                                        key: 'offering',
                                        label: 'Offering',
                                        count: stageCounts.offering,
                                    },
                                    {
                                        key: 'hired',
                                        label: 'Diterima',
                                        count: stageCounts.hired,
                                    },
                                    {
                                        key: 'rejected',
                                        label: 'Ditolak',
                                        count: stageCounts.rejected,
                                    },
                                ].map((st) => (
                                    <div
                                        key={st.key}
                                        className="rounded-lg border border-gray-200 bg-white p-3 text-center shadow-sm dark:border-gray-800 dark:bg-gray-800"
                                    >
                                        <div className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                            {st.label}
                                        </div>
                                        <div className="mt-1 text-lg font-black text-gray-900 dark:text-gray-100">
                                            {st.count}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Applications Table */}
                            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-700">
                                        <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold">
                                                    Nama Pelamar
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Kontak
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tahapan Saat Ini
                                                </th>
                                                <th className="px-6 py-3 font-semibold">
                                                    Tanggal Daftar
                                                </th>
                                                <th className="px-6 py-3 text-right font-semibold">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                            {applications.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={5}
                                                        className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                                                    >
                                                        Belum ada kandidat yang
                                                        mengajukan lamaran untuk
                                                        posisi ini.
                                                    </td>
                                                </tr>
                                            ) : (
                                                applications.map((app) => (
                                                    <tr
                                                        key={app.id}
                                                        className="transition hover:bg-gray-50 dark:hover:bg-gray-700/30"
                                                    >
                                                        <td className="px-6 py-4">
                                                            <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                                {
                                                                    app.applicant_name
                                                                }
                                                            </div>
                                                            {app.is_converted && (
                                                                <span className="mt-1 inline-flex text-[11px] font-bold text-emerald-600">
                                                                    &check;
                                                                    Sudah Jadi
                                                                    Karyawan
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">
                                                            <div>
                                                                {app.email}
                                                            </div>
                                                            <div>
                                                                {app.phone}
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span
                                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                                    app.current_stage_variant ===
                                                                    'success'
                                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                                                        : app.current_stage_variant ===
                                                                            'danger'
                                                                          ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                                                                          : app.current_stage_variant ===
                                                                              'warning'
                                                                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                                                                            : 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300'
                                                                }`}
                                                            >
                                                                {
                                                                    app.current_stage_label
                                                                }
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">
                                                            {app.applied_date}
                                                        </td>
                                                        <td className="px-6 py-4 text-right">
                                                            <Link
                                                                href={route(
                                                                    'recruitment.applications.show',
                                                                    app.uuid,
                                                                )}
                                                                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
                                                            >
                                                                Lihat Berkas
                                                                &rarr;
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
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
