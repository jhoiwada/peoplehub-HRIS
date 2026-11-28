import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AnnouncementItem } from '@/types/announcement';
import { Head, Link, router } from '@inertiajs/react';

interface Props {
    announcement: AnnouncementItem;
    canManage: boolean;
}

export default function AnnouncementShow({ announcement, canManage }: Props) {
    const handleDelete = () => {
        if (confirm('Apakah Anda yakin ingin menghapus pengumuman ini?')) {
            router.delete(route('announcements.destroy', announcement.uuid));
        }
    };

    const getCategoryBadge = (category: string, label: string) => {
        switch (category) {
            case 'urgent':
                return (
                    <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                        {label}
                    </span>
                );
            case 'policy':
                return (
                    <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800">
                        {label}
                    </span>
                );
            case 'holiday':
                return (
                    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        {label}
                    </span>
                );
            case 'event':
                return (
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {label}
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                        {label}
                    </span>
                );
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <Link
                            href={route('announcements.index')}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-50"
                            title="Kembali ke Daftar Pengumuman"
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
                                Rincian Pengumuman
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Dipublikasikan oleh {announcement.author_name}
                            </p>
                        </div>
                    </div>

                    {canManage && (
                        <div className="flex items-center gap-2">
                            <Link
                                href={route(
                                    'announcements.edit',
                                    announcement.uuid,
                                )}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                            >
                                <svg
                                    className="mr-1.5 h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                    />
                                </svg>
                                Ubah
                            </Link>
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100"
                            >
                                <svg
                                    className="mr-1.5 h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                </svg>
                                Hapus
                            </button>
                        </div>
                    )}
                </div>
            }
        >
            <Head title={announcement.title} />

            <div className="py-8">
                <div className="mx-auto max-w-4xl space-y-6 sm:px-6 lg:px-8">
                    <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        {/* Header Post */}
                        <div className="mb-6 border-b border-slate-100 pb-5">
                            <div className="mb-3 flex flex-wrap items-center gap-2">
                                {announcement.is_pinned && (
                                    <span className="inline-flex items-center rounded bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">
                                        <svg
                                            className="mr-1 h-3 w-3"
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M5 4a2 2 0 012-2h6a2 2 0 012 2v14l-5-2.5L5 18V4z" />
                                        </svg>
                                        Disematkan
                                    </span>
                                )}
                                {getCategoryBadge(
                                    announcement.category,
                                    announcement.category_label,
                                )}
                            </div>

                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                {announcement.title}
                            </h1>

                            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-500">
                                <div>
                                    Penulis:{' '}
                                    <span className="font-semibold text-slate-800">
                                        {announcement.author_name}
                                    </span>
                                </div>
                                <div>
                                    Dipublikasikan:{' '}
                                    <span className="font-semibold text-slate-800">
                                        {announcement.published_at ?? '-'}
                                    </span>
                                </div>
                                <div>
                                    Target Cabang:{' '}
                                    <span className="font-semibold text-slate-800">
                                        {announcement.branch_name}
                                    </span>
                                </div>
                                <div>
                                    Target Divisi:{' '}
                                    <span className="font-semibold text-slate-800">
                                        {announcement.department_name}
                                    </span>
                                </div>
                                {canManage &&
                                    announcement.reads_count !== undefined && (
                                        <div>
                                            Telah Dibaca:{' '}
                                            <span className="font-semibold text-indigo-600">
                                                {announcement.reads_count}{' '}
                                                karyawan
                                            </span>
                                        </div>
                                    )}
                            </div>
                        </div>

                        {/* Konten Utama */}
                        <div className="prose max-w-none whitespace-pre-line text-sm font-normal leading-relaxed text-slate-800 sm:text-base">
                            {announcement.content}
                        </div>

                        {/* Footer Catatan */}
                        {announcement.expires_at && (
                            <div className="mt-8 border-t border-slate-100 pt-4 text-xs text-slate-400">
                                Pengumuman ini dijadwalkan berakhir pada{' '}
                                {announcement.expires_at}.
                            </div>
                        )}
                    </article>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
