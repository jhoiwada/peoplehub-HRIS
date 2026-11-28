import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Branch, Company, Department, Position } from '@/types/employee';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

interface Props {
    companies: Company[];
    branches: Branch[];
    departments: Department[];
    positions: Position[];
    managers: { id: number; full_name: string; employee_number: string }[];
    genders: { value: string; label: string }[];
    employmentStatuses: { value: string; label: string }[];
    familyRelationships: { value: string; label: string }[];
    ptkpOptions: string[];
}

export default function Create({
    companies,
    branches,
    departments,
    positions,
    managers,
    genders,
    employmentStatuses,
    familyRelationships,
    ptkpOptions,
}: Props) {
    const [currentStep, setCurrentStep] = useState<number>(1);

    const { data, setData, post, processing, errors } = useForm({
        // Step 1: Data Pribadi
        full_name: '',
        nickname: '',
        national_id: '',
        gender: 'male',
        birth_place: '',
        birth_date: '',
        religion: 'Islam',
        marital_status: 'single',
        phone: '',
        email_personal: '',
        address_ktp: '',
        address_domicile: '',

        // Step 2: Penempatan Kerja
        company_id: companies[0]?.id || '',
        branch_id: branches[0]?.id || '',
        department_id: departments[0]?.id || '',
        position_id: positions[0]?.id || '',
        manager_id: '',
        employee_number: '',
        employment_status: 'permanent',
        join_date: new Date().toISOString().split('T')[0],
        contract_start: '',
        contract_end: '',
        status: 'active',

        // Step 3: Pajak & Bank
        email_work: '',
        tax_id: '',
        ptkp_status: 'TK/0',
        bpjs_health_no: '',
        bpjs_employment_no: '',
        bank_name: 'BCA',
        bank_account_no: '',
        bank_account_name: '',

        // Step 4: Kontak Darurat / Keluarga
        families: [
            {
                name: '',
                relationship: 'spouse',
                birth_date: '',
                is_dependent: false,
                is_emergency_contact: true,
                phone: '',
            },
        ],
    });

    const filteredBranches = branches.filter(
        (b) => !data.company_id || b.company_id === Number(data.company_id),
    );
    const filteredDepartments = departments.filter(
        (d) => !data.company_id || d.company_id === Number(data.company_id),
    );
    const filteredPositions = positions.filter(
        (p) =>
            (!data.company_id || p.company_id === Number(data.company_id)) &&
            (!data.department_id ||
                p.department_id === Number(data.department_id)),
    );

    const handleAddFamily = () => {
        setData('families', [
            ...data.families,
            {
                name: '',
                relationship: 'child',
                birth_date: '',
                is_dependent: true,
                is_emergency_contact: false,
                phone: '',
            },
        ]);
    };

    const handleRemoveFamily = (index: number) => {
        const updated = data.families.filter((_, idx) => idx !== index);
        setData('families', updated);
    };

    const handleFamilyChange = (index: number, field: string, val: unknown) => {
        const updated = [...data.families];
        updated[index] = { ...updated[index], [field]: val };
        setData('families', updated);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('employees.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                            Pendaftaran Karyawan Baru
                        </h1>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Lengkapi seluruh tahapan isian data kepegawaian di
                            bawah ini.
                        </p>
                    </div>
                    <div>
                        <Link
                            href={route('employees.index')}
                            className="inline-flex min-h-[44px] items-center rounded border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                            Batal
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title="Tambah Karyawan Baru" />

            <div className="py-6">
                <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Stepper Navigation */}
                    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                        <nav aria-label="Progress">
                            <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {[
                                    { step: 1, title: 'Data Pribadi' },
                                    { step: 2, title: 'Penempatan' },
                                    { step: 3, title: 'Pajak & Bank' },
                                    { step: 4, title: 'Kontak Darurat' },
                                ].map((item) => (
                                    <li key={item.step}>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCurrentStep(item.step)
                                            }
                                            className={`flex min-h-[44px] w-full items-center gap-2 rounded p-2 text-left text-xs font-semibold transition-colors ${
                                                currentStep === item.step
                                                    ? 'border border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                                                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-700'
                                            }`}
                                        >
                                            <span
                                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                                                    currentStep === item.step
                                                        ? 'bg-blue-800 text-white'
                                                        : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                                                }`}
                                            >
                                                {item.step}
                                            </span>
                                            <span className="truncate">
                                                {item.title}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ol>
                        </nav>
                    </div>

                    {/* Form Container */}
                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                        {/* Tahap 1: Data Pribadi */}
                        {currentStep === 1 && (
                            <div className="space-y-4">
                                <h3 className="border-b border-slate-200 pb-2 text-base font-bold text-slate-900 dark:border-slate-700 dark:text-slate-100">
                                    Tahap 1: Biodata & Data Kependudukan
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nama Lengkap (sesuai KTP){' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={data.full_name}
                                            onChange={(e) =>
                                                setData(
                                                    'full_name',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:ring-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                        {errors.full_name && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {errors.full_name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nama Panggilan
                                        </label>
                                        <input
                                            type="text"
                                            value={data.nickname}
                                            onChange={(e) =>
                                                setData(
                                                    'nickname',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            NIK KTP (16 Digit){' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            maxLength={16}
                                            value={data.national_id}
                                            onChange={(e) =>
                                                setData(
                                                    'national_id',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="3171xxxxxxxxxxxx"
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:ring-2 focus:ring-indigo-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                        {errors.national_id && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {errors.national_id}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Jenis Kelamin{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <select
                                            value={data.gender}
                                            onChange={(e) =>
                                                setData(
                                                    'gender',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                            {genders.map((g) => (
                                                <option
                                                    key={g.value}
                                                    value={g.value}
                                                >
                                                    {g.value === 'male'
                                                        ? 'Laki-laki'
                                                        : 'Perempuan'}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Tempat Lahir
                                        </label>
                                        <input
                                            type="text"
                                            value={data.birth_place}
                                            onChange={(e) =>
                                                setData(
                                                    'birth_place',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Tanggal Lahir{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={data.birth_date}
                                            onChange={(e) =>
                                                setData(
                                                    'birth_date',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                        {errors.birth_date && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {errors.birth_date}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Agama
                                        </label>
                                        <input
                                            type="text"
                                            value={data.religion}
                                            onChange={(e) =>
                                                setData(
                                                    'religion',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nomor Telepon Pribadi
                                        </label>
                                        <input
                                            type="text"
                                            value={data.phone}
                                            onChange={(e) =>
                                                setData('phone', e.target.value)
                                            }
                                            placeholder="+6281234567890"
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Email Pribadi
                                        </label>
                                        <input
                                            type="email"
                                            value={data.email_personal}
                                            onChange={(e) =>
                                                setData(
                                                    'email_personal',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Alamat KTP
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={data.address_ktp}
                                            onChange={(e) =>
                                                setData(
                                                    'address_ktp',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tahap 2: Penempatan Kerja */}
                        {currentStep === 2 && (
                            <div className="space-y-4">
                                <h3 className="border-b border-slate-200 pb-2 text-base font-bold text-slate-900 dark:border-slate-700 dark:text-slate-100">
                                    Tahap 2: Struktur Organisasi & Kepegawaian
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Perusahaan{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <select
                                            required
                                            value={data.company_id}
                                            onChange={(e) =>
                                                setData(
                                                    'company_id',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                            {companies.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nomor Induk Karyawan (NIK Internal){' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={data.employee_number}
                                            onChange={(e) =>
                                                setData(
                                                    'employee_number',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Contoh: EMP-004"
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                        {errors.employee_number && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {errors.employee_number}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Cabang Kantor{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <select
                                            required
                                            value={data.branch_id}
                                            onChange={(e) =>
                                                setData(
                                                    'branch_id',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                            {filteredBranches.map((b) => (
                                                <option key={b.id} value={b.id}>
                                                    {b.name} ({b.code})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Departemen{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <select
                                            required
                                            value={data.department_id}
                                            onChange={(e) =>
                                                setData(
                                                    'department_id',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                            {filteredDepartments.map((d) => (
                                                <option key={d.id} value={d.id}>
                                                    {d.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Jabatan / Posisi{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <select
                                            required
                                            value={data.position_id}
                                            onChange={(e) =>
                                                setData(
                                                    'position_id',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                            {filteredPositions.map((p) => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Atasan Langsung (Manager)
                                        </label>
                                        <select
                                            value={data.manager_id}
                                            onChange={(e) =>
                                                setData(
                                                    'manager_id',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                            <option value="">
                                                Tidak ada (Posisi Eksekutif)
                                            </option>
                                            {managers.map((m) => (
                                                <option key={m.id} value={m.id}>
                                                    {m.full_name} (
                                                    {m.employee_number})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Status Ikatan Kerja{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <select
                                            value={data.employment_status}
                                            onChange={(e) =>
                                                setData(
                                                    'employment_status',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                            {employmentStatuses.map((s) => (
                                                <option
                                                    key={s.value}
                                                    value={s.value}
                                                >
                                                    {s.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Tanggal Mulai Bekerja{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="date"
                                            required
                                            value={data.join_date}
                                            onChange={(e) =>
                                                setData(
                                                    'join_date',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tahap 3: Pajak, BPJS & Rekening Bank */}
                        {currentStep === 3 && (
                            <div className="space-y-4">
                                <h3 className="border-b border-slate-200 pb-2 text-base font-bold text-slate-900 dark:border-slate-700 dark:text-slate-100">
                                    Tahap 3: Akun Kerja, Pajak & Rekening
                                </h3>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Email Kantor
                                        </label>
                                        <input
                                            type="email"
                                            value={data.email_work}
                                            onChange={(e) =>
                                                setData(
                                                    'email_work',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="nama@peoplehub.local"
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nomor NPWP
                                        </label>
                                        <input
                                            type="text"
                                            value={data.tax_id}
                                            onChange={(e) =>
                                                setData(
                                                    'tax_id',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="01.234.567.8-901.000"
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Status PTKP Pajak PPh 21{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <select
                                            value={data.ptkp_status}
                                            onChange={(e) =>
                                                setData(
                                                    'ptkp_status',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        >
                                            {ptkpOptions.map((opt) => (
                                                <option key={opt} value={opt}>
                                                    {opt}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nama Bank
                                        </label>
                                        <input
                                            type="text"
                                            value={data.bank_name}
                                            onChange={(e) =>
                                                setData(
                                                    'bank_name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="BCA, Mandiri, BNI, BRI, dll"
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nomor Rekening Bank
                                        </label>
                                        <input
                                            type="text"
                                            value={data.bank_account_no}
                                            onChange={(e) =>
                                                setData(
                                                    'bank_account_no',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Atas Nama Rekening
                                        </label>
                                        <input
                                            type="text"
                                            value={data.bank_account_name}
                                            onChange={(e) =>
                                                setData(
                                                    'bank_account_name',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nomor BPJS Kesehatan
                                        </label>
                                        <input
                                            type="text"
                                            value={data.bpjs_health_no}
                                            onChange={(e) =>
                                                setData(
                                                    'bpjs_health_no',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Nomor BPJS Ketenagakerjaan
                                        </label>
                                        <input
                                            type="text"
                                            value={data.bpjs_employment_no}
                                            onChange={(e) =>
                                                setData(
                                                    'bpjs_employment_no',
                                                    e.target.value,
                                                )
                                            }
                                            className="min-h-[44px] w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tahap 4: Kontak Darurat & Keluarga */}
                        {currentStep === 4 && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-700">
                                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                        Tahap 4: Anggota Keluarga & Kontak
                                        Darurat
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={handleAddFamily}
                                        className="min-h-[40px] rounded bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                                    >
                                        + Tambah Anggota
                                    </button>
                                </div>

                                {data.families.map((fam, idx) => (
                                    <div
                                        key={idx}
                                        className="space-y-3 rounded border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                                Anggota #{idx + 1}
                                            </span>
                                            {data.families.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveFamily(idx)
                                                    }
                                                    className="text-xs text-rose-600 hover:underline"
                                                >
                                                    Hapus
                                                </button>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                            <div>
                                                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">
                                                    Nama
                                                </label>
                                                <input
                                                    type="text"
                                                    value={fam.name}
                                                    onChange={(e) =>
                                                        handleFamilyChange(
                                                            idx,
                                                            'name',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="min-h-[40px] w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-800"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">
                                                    Hubungan
                                                </label>
                                                <select
                                                    value={fam.relationship}
                                                    onChange={(e) =>
                                                        handleFamilyChange(
                                                            idx,
                                                            'relationship',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="min-h-[40px] w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-800"
                                                >
                                                    {familyRelationships.map(
                                                        (r) => (
                                                            <option
                                                                key={r.value}
                                                                value={r.value}
                                                            >
                                                                {r.label}
                                                            </option>
                                                        ),
                                                    )}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">
                                                    Nomor Telepon
                                                </label>
                                                <input
                                                    type="text"
                                                    value={fam.phone}
                                                    onChange={(e) =>
                                                        handleFamilyChange(
                                                            idx,
                                                            'phone',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="min-h-[40px] w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-800"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex gap-4 pt-1">
                                            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        fam.is_emergency_contact
                                                    }
                                                    onChange={(e) =>
                                                        handleFamilyChange(
                                                            idx,
                                                            'is_emergency_contact',
                                                            e.target.checked,
                                                        )
                                                    }
                                                    className="rounded border-slate-300 text-blue-800 focus:ring-indigo-600"
                                                />
                                                Jadikan Kontak Darurat
                                            </label>
                                            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                                                <input
                                                    type="checkbox"
                                                    checked={fam.is_dependent}
                                                    onChange={(e) =>
                                                        handleFamilyChange(
                                                            idx,
                                                            'is_dependent',
                                                            e.target.checked,
                                                        )
                                                    }
                                                    className="rounded border-slate-300 text-blue-800 focus:ring-indigo-600"
                                                />
                                                Tanggungan Pajak (PTKP)
                                            </label>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Navigation Footer Buttons */}
                        <div className="flex items-center justify-between border-t border-slate-200 pt-5 dark:border-slate-700">
                            {currentStep > 1 ? (
                                <button
                                    type="button"
                                    onClick={() => setCurrentStep((s) => s - 1)}
                                    className="min-h-[44px] rounded bg-slate-100 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-300"
                                >
                                    &larr; Tahap Sebelumnya
                                </button>
                            ) : (
                                <div />
                            )}

                            {currentStep < 4 ? (
                                <button
                                    type="button"
                                    onClick={() => setCurrentStep((s) => s + 1)}
                                    className="min-h-[44px] rounded bg-slate-900 px-6 py-2 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                                >
                                    Lanjut ke Tahap {currentStep + 1} &rarr;
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="min-h-[44px] rounded bg-blue-800 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Data Karyawan'}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
