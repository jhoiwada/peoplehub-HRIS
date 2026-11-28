import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { CategoryOption, OrganizationOption } from '@/types/announcement';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface AnnouncementFormItem {
    id: number;
    uuid: string;
    title: string;
    content: string;
    category: string;
    branch_id: number | null;
    department_id: number | null;
    is_pinned: boolean;
    published_at: string | null;
    expires_at: string | null;
}

interface Props {
    announcement: AnnouncementFormItem;
    branches: OrganizationOption[];
    departments: OrganizationOption[];
    categories: CategoryOption[];
}

export default function AnnouncementEdit({
    announcement,
    branches,
    departments,
    categories,
}: Props) {
    const { data, setData, put, processing, errors } = useForm({
        title: announcement.title,
        content: announcement.content,
        category: announcement.category,
        branch_id: announcement.branch_id ? String(announcement.branch_id) : '',
        department_id: announcement.department_id
            ? String(announcement.department_id)
            : '',
        is_pinned: announcement.is_pinned,
        published_at: announcement.published_at || '',
        expires_at: announcement.expires_at || '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('announcements.update', announcement.uuid));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link
                        href={route('announcements.show', announcement.uuid)}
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
                            Ubah Pengumuman
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Perbarui judul, isi, target penerima, atau jadwal
                            tayang pengumuman.
                        </p>
                    </div>
                </div>
            }
        >
            <Head title={`Ubah Pengumuman - ${announcement.title}`} />

            <div className="py-8">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8">
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
                    >
                        {/* Judul Pengumuman */}
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-800">
                                Judul Pengumuman{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            />
                            {errors.title && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.title}
                                </p>
                            )}
                        </div>

                        {/* Kategori & Opsi Sematkan */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-semibold text-slate-800">
                                    Kategori Pengumuman{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={data.category}
                                    onChange={(e) =>
                                        setData('category', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                    required
                                >
                                    {categories.map((cat) => (
                                        <option
                                            key={cat.value}
                                            value={cat.value}
                                        >
                                            {cat.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.category && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.category}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center pt-6">
                                <label className="flex cursor-pointer select-none items-center gap-2">
                                    <input
                                        type="checkbox"
                                        checked={data.is_pinned}
                                        onChange={(e) =>
                                            setData(
                                                'is_pinned',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="text-sm font-medium text-slate-700">
                                        Sematkan di Atas (Pin Announcement)
                                    </span>
                                </label>
                            </div>
                        </div>

                        {/* Target Audiens: Cabang & Departemen */}
                        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-2 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-semibold text-slate-800">
                                    Target Cabang
                                </label>
                                <select
                                    value={data.branch_id}
                                    onChange={(e) =>
                                        setData('branch_id', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="">
                                        Semua Cabang (Global)
                                    </option>
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name} ({b.code})
                                        </option>
                                    ))}
                                </select>
                                <p className="mt-1 text-xs text-slate-400">
                                    Kosongkan jika berlaku untuk seluruh kantor.
                                </p>
                                {errors.branch_id && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.branch_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-semibold text-slate-800">
                                    Target Departemen
                                </label>
                                <select
                                    value={data.department_id}
                                    onChange={(e) =>
                                        setData('department_id', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                >
                                    <option value="">
                                        Semua Departemen (Global)
                                    </option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name} ({d.code})
                                        </option>
                                    ))}
                                </select>
                                <p className="mt-1 text-xs text-slate-400">
                                    Kosongkan jika berlaku untuk seluruh divisi.
                                </p>
                                {errors.department_id && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.department_id}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Isi Pengumuman */}
                        <div>
                            <label className="mb-1 block text-sm font-semibold text-slate-800">
                                Isi Pengumuman{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            <textarea
                                value={data.content}
                                onChange={(e) =>
                                    setData('content', e.target.value)
                                }
                                rows={8}
                                className="w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                required
                            />
                            {errors.content && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.content}
                                </p>
                            )}
                        </div>

                        {/* Jadwal Tayang & Kadaluarsa */}
                        <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-2 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-sm font-semibold text-slate-800">
                                    Tanggal Mulai Tayang
                                </label>
                                <input
                                    type="datetime-local"
                                    value={data.published_at}
                                    onChange={(e) =>
                                        setData('published_at', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.published_at && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.published_at}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-semibold text-slate-800">
                                    Tanggal Selesai Tayang (Kadaluarsa)
                                </label>
                                <input
                                    type="datetime-local"
                                    value={data.expires_at}
                                    onChange={(e) =>
                                        setData('expires_at', e.target.value)
                                    }
                                    className="min-h-[44px] w-full rounded-lg border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                />
                                {errors.expires_at && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.expires_at}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Tombol Aksi */}
                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                            <Link
                                href={route(
                                    'announcements.show',
                                    announcement.uuid,
                                )}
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
                                    ? 'Menyimpan...'
                                    : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
