import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';

interface EmployeeItem {
    id: number;
    name: string;
    employee_number: string;
    department_id: number;
    department_name: string;
    position_name: string;
}

interface DepartmentItem {
    id: number;
    name: string;
    code?: string;
}

interface ProjectItem {
    id: number;
    name: string;
    remaining_hours: number;
}

interface CompensationOption {
    value: string;
    label: string;
}

interface Props {
    employees: EmployeeItem[];
    departments: DepartmentItem[];
    projects: ProjectItem[];
    compensation_types: CompensationOption[];
}

export default function Create({
    employees,
    departments,
    projects,
    compensation_types,
}: Props) {
    const [empSearch, setEmpSearch] = useState('');
    const [empDeptFilter, setEmpDeptFilter] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        title: '',
        reason: '',
        department_id: '',
        project_id: '',
        date: new Date().toISOString().split('T')[0],
        start_time: '18:00',
        end_time: '21:00',
        is_holiday: false,
        compensation_type: 'paid',
        employee_ids: [] as number[],
        notes: '',
    });

    // Filter daftar karyawan di antarmuka pemilihan
    const filteredEmployees = useMemo(() => {
        return employees.filter((emp) => {
            const matchSearch =
                !empSearch ||
                emp.name.toLowerCase().includes(empSearch.toLowerCase()) ||
                emp.employee_number
                    .toLowerCase()
                    .includes(empSearch.toLowerCase());
            const matchDept =
                !empDeptFilter ||
                String(emp.department_id) === String(empDeptFilter);
            return matchSearch && matchDept;
        });
    }, [employees, empSearch, empDeptFilter]);

    // Handle toggle seleksi karyawan
    const toggleEmployee = (id: number) => {
        if (data.employee_ids.includes(id)) {
            setData(
                'employee_ids',
                data.employee_ids.filter((item) => item !== id),
            );
        } else {
            setData('employee_ids', [...data.employee_ids, id]);
        }
    };

    const selectAllFiltered = () => {
        const idsToAdd = filteredEmployees.map((e) => e.id);
        const combined = Array.from(
            new Set([...data.employee_ids, ...idsToAdd]),
        );
        setData('employee_ids', combined);
    };

    const deselectAllFiltered = () => {
        const idsToRemove = new Set(filteredEmployees.map((e) => e.id));
        setData(
            'employee_ids',
            data.employee_ids.filter((id) => !idsToRemove.has(id)),
        );
    };

    // Kalkulasi estimasi jam lembur
    const durationHours = useMemo(() => {
        if (!data.start_time || !data.end_time) return 0;
        const [startH, startM] = data.start_time.split(':').map(Number);
        const [endH, endM] = data.end_time.split(':').map(Number);
        let minutes = endH * 60 + endM - (startH * 60 + startM);
        if (minutes <= 0) minutes += 24 * 60;
        return roundTo(minutes / 60, 2);
    }, [data.start_time, data.end_time]);

    const totalCollectiveHours = useMemo(() => {
        return roundTo(durationHours * data.employee_ids.length, 2);
    }, [durationHours, data.employee_ids.length]);

    function roundTo(num: number, decimals: number) {
        return Number(
            Math.round(Number(num + 'e' + decimals)) + 'e-' + decimals,
        );
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('overtime.bulk.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Penerbitan SPL Kolektif (Lembur Massal)
                        </h2>
                        <p className="mt-0.5 text-sm text-gray-600">
                            Terbitkan Surat Perintah Kerja Lembur resmi bagi tim
                            atau divisi untuk pemenuhan target proyek.
                        </p>
                    </div>
                    <Link
                        href={route('overtime.bulk.index')}
                        className="inline-flex min-h-[44px] items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                    >
                        Kembali ke Daftar
                    </Link>
                </div>
            }
        >
            <Head title="Terbitkan SPL Massal" />

            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Kolom Kiri: Formulir Spesifikasi SPL */}
                        <div className="space-y-6 lg:col-span-1">
                            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                                <h3 className="border-b pb-2 text-base font-bold text-gray-900">
                                    Spesifikasi Tugas Lembur
                                </h3>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-gray-700">
                                        Judul Tugas Lembur{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.title}
                                        onChange={(e) =>
                                            setData('title', e.target.value)
                                        }
                                        placeholder="Contoh: Deployment Rilis Aplikasi V2"
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                        required
                                    />
                                    {errors.title && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.title}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-gray-700">
                                        Uraian Alasan & Urgensi{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={data.reason}
                                        onChange={(e) =>
                                            setData('reason', e.target.value)
                                        }
                                        placeholder="Jelaskan kebutuhan operasional atau deadline proyek..."
                                        className="w-full rounded-lg border-gray-300 text-sm"
                                        required
                                    />
                                    {errors.reason && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.reason}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-gray-700">
                                        Departemen Penanggung Jawab
                                    </label>
                                    <select
                                        value={data.department_id}
                                        onChange={(e) =>
                                            setData(
                                                'department_id',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">
                                            Semua Departemen / Umum
                                        </option>
                                        {departments.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1 block text-xs font-bold text-gray-700">
                                        Proyek Terkait (Pembebanan Pagu Kuota)
                                    </label>
                                    <select
                                        value={data.project_id}
                                        onChange={(e) =>
                                            setData(
                                                'project_id',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                    >
                                        <option value="">
                                            Tanpa Proyek Khusus
                                        </option>
                                        {projects.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name} (Sisa:{' '}
                                                {p.remaining_hours} Jam)
                                            </option>
                                        ))}
                                    </select>
                                    <p className="mt-1 text-[11px] text-gray-500">
                                        Jam lembur yang diterbitkan akan didebit
                                        dari sisa pagu kuota proyek ini.
                                    </p>
                                </div>

                                <div className="space-y-4 border-t pt-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-bold text-gray-700">
                                            Tanggal Lembur{' '}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            type="date"
                                            value={data.date}
                                            onChange={(e) =>
                                                setData('date', e.target.value)
                                            }
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                            required
                                        />
                                        {errors.date && (
                                            <p className="mt-1 text-xs text-red-600">
                                                {errors.date}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="mb-1 block text-xs font-bold text-gray-700">
                                                Jam Mulai{' '}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="time"
                                                value={data.start_time}
                                                onChange={(e) =>
                                                    setData(
                                                        'start_time',
                                                        e.target.value,
                                                    )
                                                }
                                                className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-1 block text-xs font-bold text-gray-700">
                                                Jam Selesai{' '}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="time"
                                                value={data.end_time}
                                                onChange={(e) =>
                                                    setData(
                                                        'end_time',
                                                        e.target.value,
                                                    )
                                                }
                                                className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id="is_holiday"
                                            checked={data.is_holiday}
                                            onChange={(e) =>
                                                setData(
                                                    'is_holiday',
                                                    e.target.checked,
                                                )
                                            }
                                            className="min-h-[20px] min-w-[20px] rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <label
                                            htmlFor="is_holiday"
                                            className="cursor-pointer text-xs font-semibold text-gray-800"
                                        >
                                            Hari Libur Resmi / Akhir Pekan
                                            (Tarif Pengali 2x-4x)
                                        </label>
                                    </div>
                                </div>

                                <div className="border-t pt-4">
                                    <label className="mb-2 block text-xs font-bold text-gray-700">
                                        Bentuk Kompensasi Lembur{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <div className="space-y-2">
                                        {compensation_types.map((c) => (
                                            <label
                                                key={c.value}
                                                className="flex cursor-pointer items-center text-xs text-gray-800"
                                            >
                                                <input
                                                    type="radio"
                                                    name="compensation_type"
                                                    value={c.value}
                                                    checked={
                                                        data.compensation_type ===
                                                        c.value
                                                    }
                                                    onChange={(e) =>
                                                        setData(
                                                            'compensation_type',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="min-h-[18px] min-w-[18px] text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <span className="ml-2 font-medium">
                                                    {c.label}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Ringkasan Simulasi Durasi */}
                            <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-xs">
                                <h4 className="font-bold text-indigo-900">
                                    Simulasi Alokasi Lembur
                                </h4>
                                <div className="flex justify-between text-indigo-800">
                                    <span>Durasi per Karyawan:</span>
                                    <span className="font-bold">
                                        {durationHours} Jam
                                    </span>
                                </div>
                                <div className="flex justify-between text-indigo-800">
                                    <span>Jumlah Ditugaskan:</span>
                                    <span className="font-bold">
                                        {data.employee_ids.length} Karyawan
                                    </span>
                                </div>
                                <div className="flex justify-between border-t border-indigo-200 pt-1.5 text-sm font-bold text-indigo-950">
                                    <span>Total Akumulasi Jam:</span>
                                    <span>{totalCollectiveHours} Jam</span>
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan: Pemilihan Massal Karyawan */}
                        <div className="space-y-4 lg:col-span-2">
                            <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                                <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <h3 className="text-base font-bold text-gray-900">
                                            Daftar Anggota Tim yang Ditugaskan
                                        </h3>
                                        <p className="mt-0.5 text-xs text-gray-500">
                                            Centang karyawan yang diperintahkan
                                            untuk bertugas pada sesi lembur ini.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                                            {data.employee_ids.length} Terpilih
                                        </span>
                                    </div>
                                </div>

                                {errors.employee_ids && (
                                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                                        {errors.employee_ids}
                                    </div>
                                )}

                                {/* Filter Pencarian Karyawan */}
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                    <div className="sm:col-span-2">
                                        <input
                                            type="text"
                                            value={empSearch}
                                            onChange={(e) =>
                                                setEmpSearch(e.target.value)
                                            }
                                            placeholder="Cari nama atau NIP karyawan..."
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                        />
                                    </div>
                                    <div>
                                        <select
                                            value={empDeptFilter}
                                            onChange={(e) =>
                                                setEmpDeptFilter(e.target.value)
                                            }
                                            className="min-h-[44px] w-full rounded-lg border-gray-300 text-sm"
                                        >
                                            <option value="">
                                                Semua Divisi
                                            </option>
                                            {departments.map((d) => (
                                                <option key={d.id} value={d.id}>
                                                    {d.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Tombol Pilih / Hapus Semua */}
                                <div className="flex items-center justify-between rounded-lg border bg-gray-50 px-3 py-2 text-xs text-gray-600">
                                    <span>
                                        Menampilkan {filteredEmployees.length}{' '}
                                        karyawan
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={selectAllFiltered}
                                            className="font-bold text-indigo-600 hover:text-indigo-800"
                                        >
                                            Pilih Semua
                                        </button>
                                        <span>|</span>
                                        <button
                                            type="button"
                                            onClick={deselectAllFiltered}
                                            className="font-bold text-gray-500 hover:text-gray-700"
                                        >
                                            Hapus Pilihan
                                        </button>
                                    </div>
                                </div>

                                {/* List Checkbox Karyawan */}
                                <div className="max-h-[450px] divide-y divide-gray-100 overflow-y-auto rounded-xl border">
                                    {filteredEmployees.length === 0 ? (
                                        <div className="p-8 text-center text-sm text-gray-500">
                                            Tidak ada karyawan yang cocok dengan
                                            kriteria pencarian.
                                        </div>
                                    ) : (
                                        filteredEmployees.map((emp) => {
                                            const isSelected =
                                                data.employee_ids.includes(
                                                    emp.id,
                                                );
                                            return (
                                                <div
                                                    key={emp.id}
                                                    onClick={() =>
                                                        toggleEmployee(emp.id)
                                                    }
                                                    className={`flex cursor-pointer items-center justify-between p-3.5 transition-colors ${
                                                        isSelected
                                                            ? 'bg-indigo-50/60'
                                                            : 'hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() => {}} // dikendalikan oleh parent div click
                                                            className="min-h-[20px] min-w-[20px] rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                        />
                                                        <div>
                                                            <p className="text-sm font-bold text-gray-900">
                                                                {emp.name}
                                                            </p>
                                                            <p className="font-mono text-xs text-gray-500">
                                                                {
                                                                    emp.employee_number
                                                                }{' '}
                                                                ,{' '}
                                                                {
                                                                    emp.department_name
                                                                }{' '}
                                                                (
                                                                {
                                                                    emp.position_name
                                                                }
                                                                )
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <span
                                                        className={`rounded px-2 py-0.5 text-xs font-semibold ${
                                                            isSelected
                                                                ? 'bg-indigo-600 text-white'
                                                                : 'text-gray-400'
                                                        }`}
                                                    >
                                                        {isSelected
                                                            ? 'Ditugaskan'
                                                            : 'Pilih'}
                                                    </span>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>

                                {/* Catatan Tambahan */}
                                <div>
                                    <label className="mb-1 block text-xs font-bold text-gray-700">
                                        Catatan Internal SPL (Opsional)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={data.notes}
                                        onChange={(e) =>
                                            setData('notes', e.target.value)
                                        }
                                        placeholder="Catatan konsumsi makanan lembur, pembagian shift, atau arahan teknis..."
                                        className="w-full rounded-lg border-gray-300 text-sm"
                                    />
                                </div>

                                {/* Tombol Simpan & Publikasi */}
                                <div className="flex items-center justify-end gap-3 border-t pt-3">
                                    <Link
                                        href={route('overtime.bulk.index')}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                                    >
                                        Batal
                                    </Link>
                                    <button
                                        type="submit"
                                        disabled={
                                            processing ||
                                            data.employee_ids.length === 0
                                        }
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-md transition-colors hover:bg-indigo-700 disabled:opacity-50"
                                    >
                                        {processing
                                            ? 'Menerbitkan SPL...'
                                            : `Terbitkan SPL (${data.employee_ids.length} Karyawan)`}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
