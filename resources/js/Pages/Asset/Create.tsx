import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface Option {
    value: string;
    label: string;
}

interface AssetCreateProps {
    categories: Option[];
    conditions: Option[];
}

export default function AssetCreate({
    categories,
    conditions,
}: AssetCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        category: 'laptop',
        asset_code: '',
        brand: '',
        model: '',
        serial_number: '',
        purchase_date: '',
        purchase_cost: '',
        condition: 'good',
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('assets.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Pendaftaran Aset Inventaris Baru
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Masukkan data identifikasi perangkat keras,
                            spesifikasi teknis, dan nomor seri barang.
                        </p>
                    </div>
                    <Link
                        href={route('assets.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Daftarkan Aset Baru" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={submit}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800"
                    >
                        <div className="space-y-6">
                            <div>
                                <InputLabel
                                    htmlFor="name"
                                    value="Nama Aset / Perangkat"
                                />
                                <TextInput
                                    id="name"
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: MacBook Pro M2 16 inch / Dell UltraSharp 27"
                                    className="mt-1 block w-full"
                                    required
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="category"
                                        value="Kategori Barang"
                                    />
                                    <select
                                        id="category"
                                        value={data.category}
                                        onChange={(e) =>
                                            setData('category', e.target.value)
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        {categories.map((c) => (
                                            <option
                                                key={c.value}
                                                value={c.value}
                                            >
                                                {c.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.category && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.category}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="asset_code"
                                        value="Kode Aset (Kosongkan untuk auto-generate)"
                                    />
                                    <TextInput
                                        id="asset_code"
                                        type="text"
                                        value={data.asset_code}
                                        onChange={(e) =>
                                            setData(
                                                'asset_code',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: AST-LAP-001"
                                        className="mt-1 block w-full font-mono uppercase"
                                    />
                                    {errors.asset_code && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.asset_code}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                                <div>
                                    <InputLabel
                                        htmlFor="brand"
                                        value="Merek / Brand"
                                    />
                                    <TextInput
                                        id="brand"
                                        type="text"
                                        value={data.brand}
                                        onChange={(e) =>
                                            setData('brand', e.target.value)
                                        }
                                        placeholder="Apple, Dell, Asus, dll"
                                        className="mt-1 block w-full"
                                    />
                                    {errors.brand && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.brand}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="model"
                                        value="Tipe / Model"
                                    />
                                    <TextInput
                                        id="model"
                                        type="text"
                                        value={data.model}
                                        onChange={(e) =>
                                            setData('model', e.target.value)
                                        }
                                        placeholder="A2780, Latitude 5430, dll"
                                        className="mt-1 block w-full"
                                    />
                                    {errors.model && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.model}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="serial_number"
                                        value="Nomor Seri (Serial Number)"
                                    />
                                    <TextInput
                                        id="serial_number"
                                        type="text"
                                        value={data.serial_number}
                                        onChange={(e) =>
                                            setData(
                                                'serial_number',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="SN1234567890"
                                        className="mt-1 block w-full font-mono"
                                    />
                                    {errors.serial_number && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.serial_number}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                                <div>
                                    <InputLabel
                                        htmlFor="condition"
                                        value="Kondisi Fisik Saat Masuk"
                                    />
                                    <select
                                        id="condition"
                                        value={data.condition}
                                        onChange={(e) =>
                                            setData('condition', e.target.value)
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        {conditions.map((c) => (
                                            <option
                                                key={c.value}
                                                value={c.value}
                                            >
                                                {c.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="purchase_date"
                                        value="Tanggal Pembelian"
                                    />
                                    <TextInput
                                        id="purchase_date"
                                        type="date"
                                        value={data.purchase_date}
                                        onChange={(e) =>
                                            setData(
                                                'purchase_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full"
                                    />
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="purchase_cost"
                                        value="Harga Perolehan (Rp)"
                                    />
                                    <TextInput
                                        id="purchase_cost"
                                        type="number"
                                        min="0"
                                        value={data.purchase_cost}
                                        onChange={(e) =>
                                            setData(
                                                'purchase_cost',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="0"
                                        className="mt-1 block w-full font-mono"
                                    />
                                </div>
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="notes"
                                    value="Catatan Tambahan / Spesifikasi"
                                />
                                <textarea
                                    id="notes"
                                    rows={3}
                                    value={data.notes}
                                    onChange={(e) =>
                                        setData('notes', e.target.value)
                                    }
                                    placeholder="Kelengkapan adapter charger, kondisi dus, tas laptop, dll..."
                                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                />
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-700">
                            <Link
                                href={route('assets.index')}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                            >
                                Batal
                            </Link>
                            <PrimaryButton
                                disabled={processing}
                                className="min-h-[44px]"
                            >
                                {processing
                                    ? 'Menyimpan...'
                                    : 'Daftarkan ke Inventaris'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
