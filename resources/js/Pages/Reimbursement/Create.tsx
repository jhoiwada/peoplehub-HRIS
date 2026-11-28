import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { ReimbursementTypeItem } from '@/types/reimbursement';
import { Head, Link, useForm } from '@inertiajs/react';
import { ChangeEvent, FormEventHandler, useState } from 'react';

interface Props {
    types: ReimbursementTypeItem[];
}

const formatIdr = (val: number): string => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(val);
};

export default function Create({ types }: Props) {
    const todayStr = new Date().toISOString().split('T')[0];

    const { data, setData, post, processing, errors } = useForm<{
        reimbursement_type_id: number;
        claim_date: string;
        amount: string;
        description: string;
        receipt: File | null;
    }>({
        reimbursement_type_id: types[0]?.id || 1,
        claim_date: todayStr,
        amount: '',
        description: '',
        receipt: null,
    });

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const selectedType = types.find(
        (t) => t.id === Number(data.reimbursement_type_id),
    );

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] || null;
        setData('receipt', file);

        if (file && file.type.startsWith('image/')) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
        } else {
            setPreviewUrl(null);
        }
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('reimbursement.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Pengajuan Reimbursement Biaya
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            Isi rincian pengeluaran operasional dan sertakan
                            bukti nota transaksi yang sah.
                        </p>
                    </div>

                    <Link
                        href={route('reimbursement.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Ajukan Reimbursement" />

            <div className="py-6">
                <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                        <form onSubmit={submit} className="space-y-6">
                            {/* Kategori Klaim */}
                            <div>
                                <label
                                    htmlFor="reimbursement_type_id"
                                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Kategori Biaya
                                </label>
                                <select
                                    id="reimbursement_type_id"
                                    value={data.reimbursement_type_id}
                                    onChange={(e) =>
                                        setData(
                                            'reimbursement_type_id',
                                            Number(e.target.value),
                                        )
                                    }
                                    className="mt-1 block min-h-[44px] w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                >
                                    {types.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.name}{' '}
                                            {t.max_amount_per_claim
                                                ? `(Maks ${formatIdr(t.max_amount_per_claim)})`
                                                : ''}
                                        </option>
                                    ))}
                                </select>
                                {selectedType?.description && (
                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        {selectedType.description}
                                    </p>
                                )}
                                {errors.reimbursement_type_id && (
                                    <p className="mt-1 text-sm text-rose-600">
                                        {errors.reimbursement_type_id}
                                    </p>
                                )}
                            </div>

                            {/* Tanggal Transaksi */}
                            <div>
                                <label
                                    htmlFor="claim_date"
                                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Tanggal Transaksi / Pembayaran
                                </label>
                                <input
                                    id="claim_date"
                                    type="date"
                                    max={todayStr}
                                    required
                                    value={data.claim_date}
                                    onChange={(e) =>
                                        setData('claim_date', e.target.value)
                                    }
                                    className="mt-1 block min-h-[44px] w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                />
                                {errors.claim_date && (
                                    <p className="mt-1 text-sm text-rose-600">
                                        {errors.claim_date}
                                    </p>
                                )}
                            </div>

                            {/* Nominal Pengeluaran */}
                            <div>
                                <label
                                    htmlFor="amount"
                                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Nominal Pengeluaran (Rupiah)
                                </label>
                                <div className="relative mt-1">
                                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-bold text-slate-500">
                                        Rp
                                    </span>
                                    <input
                                        id="amount"
                                        type="number"
                                        min="1000"
                                        step="1"
                                        required
                                        placeholder="Contoh: 150000"
                                        value={data.amount}
                                        onChange={(e) =>
                                            setData('amount', e.target.value)
                                        }
                                        className="block min-h-[44px] w-full rounded-md border-slate-300 pl-11 text-sm font-semibold shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                    />
                                </div>
                                {Number(data.amount) > 0 && (
                                    <p className="mt-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                        Terbilang:{' '}
                                        {formatIdr(Number(data.amount))}
                                    </p>
                                )}
                                {errors.amount && (
                                    <p className="mt-1 text-sm text-rose-600">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>

                            {/* Uraian Keperluan */}
                            <div>
                                <label
                                    htmlFor="description"
                                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Uraian / Keterangan Keperluan
                                </label>
                                <textarea
                                    id="description"
                                    rows={3}
                                    required
                                    placeholder="Jelaskan tujuan pengeluaran, nomor referensi nota, atau keperluan operasional..."
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                />
                                {errors.description && (
                                    <p className="mt-1 text-sm text-rose-600">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            {/* Lampiran Bukti Nota / Struk */}
                            <div>
                                <label
                                    htmlFor="receipt"
                                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Unggah Bukti Struk / Nota Pembayaran{' '}
                                    {selectedType?.requires_receipt && (
                                        <span className="text-rose-600">*</span>
                                    )}
                                </label>
                                <input
                                    id="receipt"
                                    type="file"
                                    accept="image/jpeg,image/png,image/jpg,application/pdf"
                                    required={
                                        selectedType?.requires_receipt ?? true
                                    }
                                    onChange={handleFileChange}
                                    className="mt-1 block w-full text-sm text-slate-500 file:mr-4 file:rounded-md file:border-0 file:bg-sky-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-sky-700 hover:file:bg-sky-100 dark:file:bg-slate-700 dark:file:text-slate-200"
                                />
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Format berkas: JPG, PNG, atau PDF (maksimal
                                    ukuran 5 MB).
                                </p>
                                {previewUrl && (
                                    <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                                        <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                            Pratinjau Bukti:
                                        </p>
                                        <img
                                            src={previewUrl}
                                            alt="Pratinjau Struk"
                                            className="max-h-56 rounded object-contain"
                                        />
                                    </div>
                                )}
                                {errors.receipt && (
                                    <p className="mt-1 text-sm text-rose-600">
                                        {errors.receipt}
                                    </p>
                                )}
                            </div>

                            {/* Tombol Tindakan */}
                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-700">
                                <Link
                                    href={route('reimbursement.index')}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                                >
                                    Batal
                                </Link>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-2 disabled:opacity-50 dark:bg-sky-600 dark:hover:bg-sky-700"
                                >
                                    {processing
                                        ? 'Mengirim...'
                                        : 'Kirim Pengajuan Klaim'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
