import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

interface CompanyOption {
    id: number;
    name: string;
}

interface Props {
    companies: CompanyOption[];
    defaultCompanyId?: number;
}

export default function Create({ companies, defaultCompanyId }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        company_id: defaultCompanyId ?? (companies[0]?.id || 1),
        name: '',
        start_date: '',
        end_date: '',
        payment_date: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('payroll.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Buat Periode Penggajian Baru
                        </h1>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            Tentukan siklus tanggal cut-off absensi, lembur, dan
                            tanggal pembayaran gaji.
                        </p>
                    </div>

                    <Link
                        href={route('payroll.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Buat Periode Penggajian" />

            <div className="py-6">
                <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
                    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                        <form onSubmit={submit} className="space-y-6">
                            {companies.length > 1 && (
                                <div>
                                    <label
                                        htmlFor="company_id"
                                        className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Perusahaan
                                    </label>
                                    <select
                                        id="company_id"
                                        value={data.company_id}
                                        onChange={(e) =>
                                            setData(
                                                'company_id',
                                                Number(e.target.value),
                                            )
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                    >
                                        {companies.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.company_id && (
                                        <p className="mt-1 text-sm text-rose-600">
                                            {errors.company_id}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div>
                                <label
                                    htmlFor="name"
                                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Nama Periode
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    required
                                    placeholder="Contoh: Penggajian Desember 2026"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    className="mt-1 block min-h-[44px] w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-sm text-rose-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="start_date"
                                        className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Tanggal Mulai Cut-Off
                                    </label>
                                    <input
                                        id="start_date"
                                        type="date"
                                        required
                                        value={data.start_date}
                                        onChange={(e) =>
                                            setData(
                                                'start_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                    ></input>
                                    {errors.start_date && (
                                        <p className="mt-1 text-sm text-rose-600">
                                            {errors.start_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="end_date"
                                        className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                    >
                                        Tanggal Akhir Cut-Off
                                    </label>
                                    <input
                                        id="end_date"
                                        type="date"
                                        required
                                        value={data.end_date}
                                        onChange={(e) =>
                                            setData('end_date', e.target.value)
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                    ></input>
                                    {errors.end_date && (
                                        <p className="mt-1 text-sm text-rose-600">
                                            {errors.end_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="payment_date"
                                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                                >
                                    Tanggal Pembayaran Gaji (Pay Date)
                                </label>
                                <input
                                    id="payment_date"
                                    type="date"
                                    required
                                    value={data.payment_date}
                                    onChange={(e) =>
                                        setData('payment_date', e.target.value)
                                    }
                                    className="mt-1 block min-h-[44px] w-full rounded-md border-slate-300 text-sm shadow-sm focus:border-sky-500 focus:ring-sky-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                ></input>
                                {errors.payment_date && (
                                    <p className="mt-1 text-sm text-rose-600">
                                        {errors.payment_date}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-700">
                                <Link
                                    href={route('payroll.index')}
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
                                        ? 'Menyimpan...'
                                        : 'Simpan & Buka Periode'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
