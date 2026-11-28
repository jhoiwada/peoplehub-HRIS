import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { HelpdeskCreateProps } from '@/types/helpdesk';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

export default function HelpdeskCreate({
    categories,
    priorities,
}: HelpdeskCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        subject: '',
        category: 'facility',
        priority: 'medium',
        description: '',
        is_anonymous: false,
        reporter_name_alias: '',
    });

    const selectedCategory = categories.find((c) => c.value === data.category);
    const isWbsCategory = selectedCategory?.is_wbs || false;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('helpdesk.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Buat Tiket Pengaduan / Keluhan Kerja Baru
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Sampaikan kendala fasilitas, pertanyaan kebijakan,
                            perselisihan kerja, atau laporan pelanggaran etika.
                        </p>
                    </div>
                    <Link
                        href={route('helpdesk.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                    >
                        Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head title="Buat Tiket Pengaduan Baru" />

            <div className="py-6">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Whistleblowing / Confidential Notice if enabled or category selected */}
                        {(data.is_anonymous || isWbsCategory) && (
                            <div className="space-y-2 rounded-xl border border-purple-200 bg-purple-50 p-4 dark:border-purple-800 dark:bg-purple-900/30">
                                <div className="flex items-center gap-2">
                                    <span className="rounded bg-purple-200 p-1 text-xs font-bold uppercase text-purple-800 dark:bg-purple-800 dark:text-purple-200">
                                        Perlindungan Pelapor (WBS)
                                    </span>
                                    <h4 className="text-sm font-bold text-purple-900 dark:text-purple-100">
                                        Kanal Pelaporan Rahasia & Terlindungi
                                    </h4>
                                </div>
                                <p className="text-xs leading-relaxed text-purple-800 dark:text-purple-200">
                                    Identitas asli Anda dilindungi penuh oleh
                                    kebijakan anti-retaliasi perusahaan dan Good
                                    Corporate Governance (GCG). Jika Anda
                                    mengaktifkan opsi anonim, nama Anda tidak
                                    akan ditampilkan kepada publik maupun tim
                                    penangan.
                                </p>
                            </div>
                        )}

                        <div className="space-y-5 rounded-xl border border-gray-100 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Judul / Subjek Pengaduan{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={data.subject}
                                    onChange={(e) =>
                                        setData('subject', e.target.value)
                                    }
                                    placeholder="Contoh: AC Ruang Kerja Lantai 3 Tidak Berfungsi / Pertanyaan Penghitungan PPh 21"
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    required
                                />
                                {errors.subject && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.subject}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Kategori Pengaduan{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.category}
                                        onChange={(e) =>
                                            setData('category', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    >
                                        {categories.map((c) => (
                                            <option
                                                key={c.value}
                                                value={c.value}
                                            >
                                                {c.label}{' '}
                                                {c.is_wbs
                                                    ? '(Whistleblowing)'
                                                    : ''}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.category && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.category}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Tingkat Urgensi (SLA){' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={data.priority}
                                        onChange={(e) =>
                                            setData('priority', e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    >
                                        {priorities.map((p) => (
                                            <option
                                                key={p.value}
                                                value={p.value}
                                            >
                                                {p.label} (Target SLA:{' '}
                                                {p.sla_hours} Jam)
                                            </option>
                                        ))}
                                    </select>
                                    {errors.priority && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {errors.priority}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Anonymous / Whistleblowing Toggle */}
                            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                                <div className="flex items-start">
                                    <div className="flex h-5 items-center">
                                        <input
                                            id="is_anonymous"
                                            type="checkbox"
                                            checked={data.is_anonymous}
                                            onChange={(e) =>
                                                setData(
                                                    'is_anonymous',
                                                    e.target.checked,
                                                )
                                            }
                                            className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                    </div>
                                    <div className="ml-3 text-sm">
                                        <label
                                            htmlFor="is_anonymous"
                                            className="font-semibold text-gray-800 dark:text-gray-200"
                                        >
                                            Ajukan Sebagai Pengaduan Rahasia /
                                            Anonim
                                        </label>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Nama dan data profil karyawan Anda
                                            tidak akan ditautkan ke tiket ini
                                            untuk menjaga kerahasiaan identitas.
                                        </p>
                                    </div>
                                </div>

                                {data.is_anonymous && (
                                    <div className="pt-2">
                                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300">
                                            Nama Samaran / Alias (Opsional)
                                        </label>
                                        <input
                                            type="text"
                                            value={data.reporter_name_alias}
                                            onChange={(e) =>
                                                setData(
                                                    'reporter_name_alias',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: Saksi Karyawan 01 (Biarkan kosong untuk 'Pelapor Rahasia')"
                                            className="mt-1 block w-full rounded-md border-gray-300 text-xs focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                        />
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Rincian Uraian Pengaduan / Keluhan{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    rows={6}
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Jelaskan secara kronologis kronologi kejadian, pihak yang terlibat, lokasi, tanggal, dampak yang dirasakan, serta hasil penanganan yang diharapkan..."
                                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
                                    required
                                />
                                {errors.description && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {errors.description}
                                    </p>
                                )}
                                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                                    Minimal 10 karakter. Berikan rincian sejelas
                                    mungkin untuk mempermudah tindak lanjut.
                                </p>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end gap-3">
                            <Link
                                href={route('helpdesk.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                            >
                                Batal
                            </Link>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-transparent bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                            >
                                {processing
                                    ? 'Mengirimkan...'
                                    : 'Kirim Pengaduan Tiket'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
