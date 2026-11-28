import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AssetSummary } from '@/types/asset';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

interface PaginatedAssets {
    data: AssetSummary[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
}

interface AssetIndexProps {
    myAssets: AssetSummary[];
    allAssets: PaginatedAssets;
    canManage: boolean;
    filters: {
        category: string;
        status: string;
    };
}

export default function AssetIndex({
    myAssets,
    allAssets,
    canManage,
    filters,
}: AssetIndexProps) {
    const [activeTab, setActiveTab] = useState<'my' | 'all'>('my');
    const [categoryFilter, setCategoryFilter] = useState(filters.category);
    const [statusFilter, setStatusFilter] = useState(filters.status);

    const handleFilterChange = (cat: string, stat: string) => {
        setCategoryFilter(cat);
        setStatusFilter(stat);
        router.get(
            route('assets.index'),
            { category: cat, status: stat },
            { preserveState: true, replace: true },
        );
    };

    const getStatusBadge = (variant: string) => {
        switch (variant) {
            case 'success':
                return 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950 dark:text-emerald-400';
            case 'info':
                return 'bg-blue-50 text-blue-700 ring-blue-600/20 dark:bg-blue-950 dark:text-blue-400';
            case 'warning':
                return 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950 dark:text-amber-400';
            default:
                return 'bg-gray-50 text-gray-700 ring-gray-600/20 dark:bg-gray-800 dark:text-gray-400';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Inventaris Aset & Fasilitas Perusahaan
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Pencatatan perangkat keras kerja, serah terima staf,
                            dan riwayat peminjaman aset kantor.
                        </p>
                    </div>

                    {canManage && (
                        <Link
                            href={route('assets.create')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                        >
                            + Daftarkan Aset Baru
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Manajemen Aset Perusahaan" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Tab Navigasi */}
                    {canManage && (
                        <div className="flex space-x-2 border-b border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={() => setActiveTab('my')}
                                className={`min-h-[44px] px-4 py-2.5 text-sm font-semibold transition-colors ${
                                    activeTab === 'my'
                                        ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                }`}
                            >
                                Aset yang Saya Pegang ({myAssets?.length ?? 0})
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('all')}
                                className={`min-h-[44px] px-4 py-2.5 text-sm font-semibold transition-colors ${
                                    activeTab === 'all'
                                        ? 'border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400'
                                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                }`}
                            >
                                Seluruh Inventaris Kantor (
                                {allAssets?.total ?? 0})
                            </button>
                        </div>
                    )}

                    {/* Filter (Hanya tampil di tab Seluruh Inventaris) */}
                    {activeTab === 'all' && canManage && (
                        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <div className="flex items-center gap-2">
                                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                    Kategori:
                                </label>
                                <select
                                    value={categoryFilter}
                                    onChange={(e) =>
                                        handleFilterChange(
                                            e.target.value,
                                            statusFilter,
                                        )
                                    }
                                    className="min-h-[40px] rounded-lg border-gray-300 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                >
                                    <option value="">Semua Kategori</option>
                                    <option value="laptop">
                                        Laptop / Komputer
                                    </option>
                                    <option value="monitor">
                                        Monitor & Layar
                                    </option>
                                    <option value="phone">
                                        Smartphone / Tablet
                                    </option>
                                    <option value="vehicle">
                                        Kendaraan Dinas
                                    </option>
                                    <option value="accessory">
                                        Aksesoris & Token
                                    </option>
                                    <option value="other">Lainnya</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2">
                                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                    Status:
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        handleFilterChange(
                                            categoryFilter,
                                            e.target.value,
                                        )
                                    }
                                    className="min-h-[40px] rounded-lg border-gray-300 text-xs dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                >
                                    <option value="">Semua Status</option>
                                    <option value="available">
                                        Tersedia di Gudang
                                    </option>
                                    <option value="assigned">
                                        Sedang Digunakan
                                    </option>
                                    <option value="maintenance">
                                        Dalam Perbaikan
                                    </option>
                                    <option value="disposed">
                                        Dihapus / Afkir
                                    </option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Tab: Aset yang Saya Pegang */}
                    {activeTab === 'my' && (
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            {myAssets.length === 0 ? (
                                <div className="px-6 py-12 text-center">
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Anda belum memiliki aset perusahaan yang
                                        tercatat dipinjamkan saat ini.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
                                    {myAssets.map((asset) => (
                                        <div
                                            key={asset.id}
                                            className="flex flex-col justify-between rounded-xl border border-gray-200 bg-gray-50/50 p-5 dark:border-gray-700 dark:bg-gray-900/40"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between">
                                                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                                        {asset.asset_code}
                                                    </span>
                                                    <span className="rounded bg-gray-200 px-2 py-0.5 text-[11px] font-semibold text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                                        {asset.condition_label}
                                                    </span>
                                                </div>
                                                <h4 className="mt-2 text-base font-bold text-gray-900 dark:text-gray-100">
                                                    {asset.name}
                                                </h4>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {asset.category_label}{' '}
                                                    {asset.brand &&
                                                        `\u2022 ${asset.brand}`}
                                                </p>
                                                <div className="mt-4 text-xs text-gray-600 dark:text-gray-400">
                                                    Diserahterimakan sejak:{' '}
                                                    <span className="font-semibold">
                                                        {asset.assigned_date ??
                                                            '-'}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-5 border-t border-gray-200/80 pt-3 dark:border-gray-700">
                                                <Link
                                                    href={route(
                                                        'assets.show',
                                                        asset.uuid,
                                                    )}
                                                    className="inline-flex min-h-[38px] w-full items-center justify-center rounded-lg border border-gray-300 bg-white text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                                                >
                                                    Lihat Rincian Aset
                                                </Link>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab: Seluruh Inventaris Kantor (HR View) */}
                    {activeTab === 'all' && canManage && (
                        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            {!allAssets ||
                            !allAssets.data ||
                            allAssets.data.length === 0 ? (
                                <div className="px-6 py-12 text-center">
                                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Tidak ditemukan data aset inventaris
                                        sesuai filter pencarian.
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 text-left text-sm dark:divide-gray-700">
                                        <thead className="bg-gray-50 dark:bg-gray-900/50">
                                            <tr>
                                                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Kode Aset
                                                </th>
                                                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Nama Barang & Merek
                                                </th>
                                                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Kategori
                                                </th>
                                                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Pemegang Saat Ini
                                                </th>
                                                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Kondisi
                                                </th>
                                                <th className="px-6 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                                    Aksi
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                            {allAssets.data.map((asset) => (
                                                <tr
                                                    key={asset.id}
                                                    className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-700/30"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                                                        {asset.asset_code}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                            {asset.name}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {asset.brand ?? '-'}{' '}
                                                            {asset.model &&
                                                                `(${asset.model})`}
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-700 dark:text-gray-300">
                                                        {asset.category_label}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <span
                                                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${getStatusBadge(
                                                                asset.status_variant,
                                                            )}`}
                                                        >
                                                            {asset.status_label}
                                                        </span>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-700 dark:text-gray-300">
                                                        {asset.current_holder ? (
                                                            <div>
                                                                <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                                    {
                                                                        asset
                                                                            .current_holder
                                                                            .full_name
                                                                    }
                                                                </div>
                                                                <div className="text-[11px] text-gray-500">
                                                                    {
                                                                        asset
                                                                            .current_holder
                                                                            .department
                                                                    }
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-400">
                                                                Tersedia di
                                                                inventaris
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-gray-600 dark:text-gray-300">
                                                        {asset.condition_label}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4 text-right">
                                                        <Link
                                                            href={route(
                                                                'assets.show',
                                                                asset.uuid,
                                                            )}
                                                            className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
                                                        >
                                                            Detail
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
