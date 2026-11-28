import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AnnouncementItem, CategoryOption } from '@/types/announcement';
import { Head, Link, router } from '@inertiajs/react';
import React, { useState } from 'react';

interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
}

interface Props {
    announcements: PaginatedData<AnnouncementItem>;
    filters: {
        category?: string;
        search?: string;
    };
    categories: CategoryOption[];
    canManage: boolean;
}

export default function AnnouncementIndex({
    announcements,
    filters,
    categories,
    canManage,
}: Props) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedCategory, setSelectedCategory] = useState(
        filters.category || '',
    );

    const handleFilter = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            route('announcements.index'),
            {
                search: search || undefined,
                category: selectedCategory || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleCategoryChange = (category: string) => {
        setSelectedCategory(category);
        router.get(
            route('announcements.index'),
            {
                search: search || undefined,
                category: category || undefined,
            },
            { preserveState: true, replace: true },
        );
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
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-slate-900">
                            Pengumuman Perusahaan
                        </h2>
                        <p className="mt-0.5 text-sm text-slate-500">
                            Pemberitahuan resmi, edaran kebijakan, hari libur,
                            dan agenda kantor.
                        </p>
                    </div>
                    {canManage && (
                        <Link
                            href={route('announcements.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <svg
                                className="mr-2 h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M12 4v16m8-8H4"
                                />
                            </svg>
                            Buat Pengumuman
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Pengumuman Perusahaan" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    {/* Filter Kategori & Pencarian */}
                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                        <form
                            onSubmit={handleFilter}
                            className="flex flex-col items-center justify-between gap-4 md:flex-row"
                        >
                            <div className="flex w-full flex-wrap gap-2 md:w-auto">
                                <button
                                    type="button"
                                    onClick={() => handleCategoryChange('')}
                                    className={`min-h-[44px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                        selectedCategory === ''
                                            ? 'bg-slate-900 text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                                >
                                    Semua Kategori
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat.value}
                                        type="button"
                                        onClick={() =>
                                            handleCategoryChange(cat.value)
                                        }
                                        className={`min-h-[44px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                            selectedCategory === cat.value
                                                ? 'bg-slate-900 text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                            </div>

                            <div className="flex w-full items-center gap-2 md:w-80">
                                <input
                                    type="text"
                                    placeholder="Cari judul atau isi pengumuman..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                <button
                                    type="submit"
                                    className="min-h-[44px] rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200"
                                >
                                    Cari
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Daftar Pengumuman */}
                    <div className="space-y-4">
                        {announcements.data.length === 0 ? (
                            <div className="rounded-xl border border-slate-200 bg-white p-12 text-center shadow-sm">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                    <svg
                                        className="h-6 w-6"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                                        />
                                    </svg>
                                </div>
                                <h3 className="text-sm font-semibold text-slate-900">
                                    Belum Ada Pengumuman
                                </h3>
                                <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                                    Belum ada siaran pengumuman aktif untuk
                                    kategori ini.
                                </p>
                            </div>
                        ) : (
                            announcements.data.map((item) => (
                                <Link
                                    key={item.uuid}
                                    href={route(
                                        'announcements.show',
                                        item.uuid,
                                    )}
                                    className={`block rounded-xl border bg-white p-5 transition-all hover:border-indigo-200 hover:shadow-md ${
                                        item.is_pinned
                                            ? 'border-indigo-300 bg-gradient-to-r from-indigo-50/20 to-white ring-1 ring-indigo-200'
                                            : 'border-slate-200'
                                    }`}
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="flex-1 space-y-2">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {item.is_pinned && (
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
                                                    item.category,
                                                    item.category_label,
                                                )}
                                                {!item.is_read && (
                                                    <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                                                        Baru
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
                                                {item.title}
                                            </h3>
                                            <p className="line-clamp-2 text-sm text-slate-600">
                                                {item.content_snippet}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                                        <div className="flex items-center gap-4">
                                            <span>
                                                Oleh:{' '}
                                                <strong className="text-slate-700">
                                                    {item.author_name}
                                                </strong>
                                            </span>
                                            <span>
                                                Tayang:{' '}
                                                {item.published_at ?? 'Draft'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                                                {item.branch_name}
                                            </span>
                                            <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                                                {item.department_name}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {announcements.last_page > 1 && (
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
                            <div className="text-sm text-slate-600">
                                Menampilkan halaman{' '}
                                <span className="font-semibold">
                                    {announcements.current_page}
                                </span>{' '}
                                dari{' '}
                                <span className="font-semibold">
                                    {announcements.last_page}
                                </span>
                            </div>
                            <div className="flex gap-2">
                                {announcements.prev_page_url && (
                                    <Link
                                        href={announcements.prev_page_url}
                                        className="min-h-[44px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                    >
                                        Sebelumnya
                                    </Link>
                                )}
                                {announcements.next_page_url && (
                                    <Link
                                        href={announcements.next_page_url}
                                        className="min-h-[44px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                                    >
                                        Selanjutnya
                                    </Link>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
