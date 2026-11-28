import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React from 'react';

interface TrainingTypeOption {
    value: string;
    label: string;
}

interface TrainingCreateProps {
    trainingTypes: TrainingTypeOption[];
}

export default function TrainingCreate({ trainingTypes }: TrainingCreateProps) {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        training_type: 'external',
        provider: '',
        location: '',
        start_date: '',
        end_date: '',
        cost: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('trainings.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Pengajuan Pelatihan & Sertifikasi Profesi
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Isi detail program pelatihan yang ingin Anda ikuti
                            untuk disetujui oleh atasan dan HRD.
                        </p>
                    </div>
                    <Link
                        href={route('trainings.index')}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Kembali
                    </Link>
                </div>
            }
        >
            <Head title="Pengajuan Pelatihan Baru" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <form
                        onSubmit={submit}
                        className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-800"
                    >
                        <div className="space-y-6">
                            <div>
                                <InputLabel
                                    htmlFor="title"
                                    value="Nama Program Pelatihan / Judul Sertifikasi"
                                />
                                <TextInput
                                    id="title"
                                    type="text"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    placeholder="Contoh: AWS Certified Solutions Architect / Scrum Master Professional"
                                    className="mt-1 block w-full"
                                    required
                                />
                                {errors.title && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="training_type"
                                        value="Jenis Pelatihan"
                                    />
                                    <select
                                        id="training_type"
                                        value={data.training_type}
                                        onChange={(e) =>
                                            setData(
                                                'training_type',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block min-h-[44px] w-full rounded-lg border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm focus:border-indigo-600 focus:ring-indigo-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        {trainingTypes.map((t) => (
                                            <option
                                                key={t.value}
                                                value={t.value}
                                            >
                                                {t.label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.training_type && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.training_type}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="provider"
                                        value="Institusi / Lembaga Penyelenggara"
                                    />
                                    <TextInput
                                        id="provider"
                                        type="text"
                                        value={data.provider}
                                        onChange={(e) =>
                                            setData('provider', e.target.value)
                                        }
                                        placeholder="Contoh: Dicoding / Amazon Web Services / BNSP"
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    {errors.provider && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.provider}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="location"
                                        value="Lokasi / Metode Pelaksanaan"
                                    />
                                    <TextInput
                                        id="location"
                                        type="text"
                                        value={data.location}
                                        onChange={(e) =>
                                            setData('location', e.target.value)
                                        }
                                        placeholder="Contoh: Online (Zoom) / Hotel Borobudur Jakarta"
                                        className="mt-1 block w-full"
                                    />
                                    {errors.location && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.location}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="cost"
                                        value="Estimasi Biaya Pendaftaran (Rp)"
                                    />
                                    <TextInput
                                        id="cost"
                                        type="number"
                                        min="0"
                                        step="1000"
                                        value={data.cost}
                                        onChange={(e) =>
                                            setData('cost', e.target.value)
                                        }
                                        placeholder="0 jika gratis atau ditanggung kantor"
                                        className="mt-1 block w-full font-mono"
                                    />
                                    {errors.cost && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.cost}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="start_date"
                                        value="Tanggal Mulai Pelatihan"
                                    />
                                    <TextInput
                                        id="start_date"
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) =>
                                            setData(
                                                'start_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    {errors.start_date && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.start_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <InputLabel
                                        htmlFor="end_date"
                                        value="Tanggal Selesai Pelatihan"
                                    />
                                    <TextInput
                                        id="end_date"
                                        type="date"
                                        value={data.end_date}
                                        onChange={(e) =>
                                            setData('end_date', e.target.value)
                                        }
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    {errors.end_date && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.end_date}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 flex justify-end gap-3 border-t border-gray-100 pt-4 dark:border-gray-700">
                            <Link
                                href={route('trainings.index')}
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
                                    : 'Kirimkan Pengajuan'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
