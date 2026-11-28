import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PendingSwapApprovalItem, ShiftRosterPageProps } from '@/types/roster';
import { Head, Link, router, useForm } from '@inertiajs/react';
import React, { useState } from 'react';

export default function ShiftRosterIndex({
    branches,
    departments,
    shifts,
    currentMonth,
    monthLabel,
    days,
    rosterMatrix,
    personalSchedules,
    personalSwapRequests,
    pendingApprovals,
    canManageRoster,
    canApproveSwap,
    filters,
}: ShiftRosterPageProps) {
    const [activeTab, setActiveTab] = useState<
        'matrix' | 'personal' | 'swaps' | 'approvals'
    >('matrix');
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);
    const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
    const [rejectingItem, setRejectingItem] =
        useState<PendingSwapApprovalItem | null>(null);

    // Filter Form
    const handleFilterChange = (key: string, value: string) => {
        router.get(
            route('attendance.roster.index'),
            {
                ...filters,
                [key]: value || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    // Navigasi Bulan Sebelumnya / Sesudahnya
    const handleMonthChange = (offset: number) => {
        const [year, month] = currentMonth.split('-').map(Number);
        const d = new Date(year, month - 1 + offset, 1);
        const nextMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        handleFilterChange('month', nextMonth);
    };

    // Form Penugasan Roster Massal
    const assignForm = useForm({
        employee_ids: [] as number[],
        start_date: `${currentMonth}-01`,
        end_date: `${currentMonth}-${String(days.length).padStart(2, '0')}`,
        assignment_type: 'fixed' as 'fixed' | 'rotating' | 'off',
        shift_id: shifts.length > 0 ? String(shifts[0].id) : '',
        pattern: [
            { shift_id: shifts[0]?.id ?? null, is_off: false },
            { shift_id: shifts[0]?.id ?? null, is_off: false },
            { shift_id: shifts[1]?.id ?? shifts[0]?.id ?? null, is_off: false },
            { shift_id: shifts[1]?.id ?? shifts[0]?.id ?? null, is_off: false },
            { shift_id: null, is_off: true },
            { shift_id: null, is_off: true },
        ],
    });

    // Form Pengajuan Tukar Shift
    const swapForm = useForm({
        requester_schedule_id:
            personalSchedules.length > 0 ? String(personalSchedules[0].id) : '',
        target_employee_id: '',
        target_schedule_id: '',
        reason: '',
    });

    // Form Penolakan Tukar Shift
    const rejectForm = useForm({
        reason: '',
    });

    // Form Tambah Pola Shift Baru
    const shiftForm = useForm({
        code: '',
        name: '',
        branch_id: '',
        color: '#4F46E5',
        start_time: '08:00',
        end_time: '17:00',
        is_overnight: false,
        break_minutes: 60,
        late_tolerance_min: 15,
    });

    const submitAssign = (e: React.FormEvent) => {
        e.preventDefault();
        assignForm.post(route('attendance.roster.assign'), {
            onSuccess: () => {
                setIsAssignModalOpen(false);
                assignForm.reset();
            },
        });
    };

    const submitSwap = (e: React.FormEvent) => {
        e.preventDefault();
        swapForm.post(route('attendance.roster.swap.store'), {
            onSuccess: () => {
                setIsSwapModalOpen(false);
                swapForm.reset();
            },
        });
    };

    const handleApproveSwap = (uuid: string) => {
        if (
            confirm(
                'Setujui permohonan tukar shift ini? Jadwal kedua karyawan akan otomatis saling bertukar di database.',
            )
        ) {
            router.post(route('attendance.roster.swap.approve', uuid));
        }
    };

    const handleRejectSwapSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rejectingItem) return;

        rejectForm.post(
            route('attendance.roster.swap.reject', rejectingItem.uuid),
            {
                onSuccess: () => {
                    setRejectingItem(null);
                    rejectForm.reset();
                },
            },
        );
    };

    const submitShift = (e: React.FormEvent) => {
        e.preventDefault();
        shiftForm.post(route('attendance.shifts.store'), {
            onSuccess: () => {
                setIsShiftModalOpen(false);
                shiftForm.reset();
            },
        });
    };

    const toggleSelectAllEmployees = () => {
        if (assignForm.data.employee_ids.length === rosterMatrix.length) {
            assignForm.setData('employee_ids', []);
        } else {
            assignForm.setData(
                'employee_ids',
                rosterMatrix.map((r) => r.id),
            );
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-700/10 dark:bg-blue-900/30 dark:text-blue-300">
                                ATT-07: Roster & Shift Multi-Cabang
                            </span>
                        </div>
                        <h2 className="mt-1 text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Penjadwalan Shift Kerja & Roster
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            Matriks penugasan jadwal kerja, pola rotasi shift
                            outlet, dan permohonan tukar shift antar karyawan
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={route('attendance.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                        >
                            Presensi GPS
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsSwapModalOpen(true)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300"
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
                                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                                />
                            </svg>
                            Ajukan Tukar Shift
                        </button>
                        {canManageRoster && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => setIsShiftModalOpen(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                >
                                    + Tambah Shift
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsAssignModalOpen(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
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
                                    Penugasan Roster Massal
                                </button>
                            </>
                        )}
                    </div>
                </div>
            }
        >
            <Head title="Jadwal Shift Kerja & Roster" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Filter & Navigasi Periode */}
                    <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Navigasi Bulan */}
                            <div className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-50 p-1 dark:border-slate-600 dark:bg-slate-700">
                                <button
                                    type="button"
                                    onClick={() => handleMonthChange(-1)}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-600"
                                    title="Bulan Sebelumnya"
                                >
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M15 19l-7-7 7-7"
                                        />
                                    </svg>
                                </button>
                                <span className="px-3 text-sm font-bold text-slate-800 dark:text-slate-200">
                                    {monthLabel}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleMonthChange(1)}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-600"
                                    title="Bulan Berikutnya"
                                >
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="2"
                                            d="M9 5l7 7-7 7"
                                        />
                                    </svg>
                                </button>
                            </div>

                            {/* Filter Cabang */}
                            <select
                                value={filters.branch_id ?? ''}
                                onChange={(e) =>
                                    handleFilterChange(
                                        'branch_id',
                                        e.target.value,
                                    )
                                }
                                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#064E3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                            >
                                <option value="">Semua Cabang / Outlet</option>
                                {branches.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name} ({b.code})
                                    </option>
                                ))}
                            </select>

                            {/* Filter Departemen */}
                            <select
                                value={filters.department_id ?? ''}
                                onChange={(e) =>
                                    handleFilterChange(
                                        'department_id',
                                        e.target.value,
                                    )
                                }
                                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#064E3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                            >
                                <option value="">Semua Departemen</option>
                                {departments.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Legenda Pola Shift */}
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-slate-500 dark:text-slate-400">
                                Pola Shift:
                            </span>
                            {shifts.map((s) => (
                                <span
                                    key={s.id}
                                    className="inline-flex items-center rounded-full px-2.5 py-0.5 font-medium text-white shadow-sm"
                                    style={{ backgroundColor: s.color }}
                                >
                                    {s.name} ({s.start_time}-{s.end_time})
                                </span>
                            ))}
                            <span className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                                Libur (Off)
                            </span>
                        </div>
                    </div>

                    {/* Navigasi Tab */}
                    <div className="border-b border-slate-200 dark:border-slate-700">
                        <nav className="flex space-x-6" aria-label="Tabs">
                            <button
                                type="button"
                                onClick={() => setActiveTab('matrix')}
                                className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-3 text-sm font-medium transition ${
                                    activeTab === 'matrix'
                                        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                                }`}
                            >
                                Matriks Roster Tim
                                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                    {rosterMatrix.length} Karyawan
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('personal')}
                                className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-3 text-sm font-medium transition ${
                                    activeTab === 'personal'
                                        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                                }`}
                            >
                                Jadwal Kerja Saya
                                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                    {personalSchedules.length} Hari
                                </span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setActiveTab('swaps')}
                                className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-3 text-sm font-medium transition ${
                                    activeTab === 'swaps'
                                        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                        : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                                }`}
                            >
                                Permohonan Tukar Shift
                                <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                    {personalSwapRequests.length}
                                </span>
                            </button>

                            {canApproveSwap && (
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('approvals')}
                                    className={`inline-flex min-h-[44px] items-center border-b-2 px-1 py-3 text-sm font-medium transition ${
                                        activeTab === 'approvals'
                                            ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                                            : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                                    }`}
                                >
                                    Persetujuan Tukar Shift
                                    {pendingApprovals.length > 0 && (
                                        <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                                            {pendingApprovals.length}
                                        </span>
                                    )}
                                </button>
                            )}
                        </nav>
                    </div>

                    {/* Tab 1: Matriks Roster Tim (Grid View Bulanan) */}
                    {activeTab === 'matrix' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {rosterMatrix.length === 0 ? (
                                <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                                    Tidak ada karyawan yang sesuai dengan filter
                                    cabang atau departemen yang dipilih.
                                </div>
                            ) : (
                                <div className="max-h-[600px] overflow-x-auto">
                                    <table className="min-w-full border-collapse divide-y divide-slate-200 text-left text-xs dark:divide-slate-700">
                                        <thead className="sticky top-0 z-20 bg-slate-50 shadow-sm backdrop-blur-sm dark:bg-slate-700/80">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="sticky left-0 z-30 min-w-[200px] border-r border-slate-200 bg-slate-50 px-4 py-3.5 font-bold uppercase text-slate-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                                >
                                                    Karyawan & Unit Kerja
                                                </th>
                                                {days.map((d) => (
                                                    <th
                                                        key={d.date}
                                                        scope="col"
                                                        className={`min-w-[50px] border-r border-slate-200/60 px-2 py-3 text-center dark:border-slate-700/60 ${
                                                            d.is_weekend
                                                                ? 'bg-rose-50/50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400'
                                                                : 'text-slate-600 dark:text-slate-300'
                                                        }`}
                                                    >
                                                        <div className="text-sm font-bold">
                                                            {d.day}
                                                        </div>
                                                        <div className="text-[10px] font-normal">
                                                            {d.day_name}
                                                        </div>
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                            {rosterMatrix.map((emp) => (
                                                <tr
                                                    key={emp.id}
                                                    className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20"
                                                >
                                                    <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-4 py-3 dark:border-slate-600 dark:bg-slate-800">
                                                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                            {emp.name}
                                                        </div>
                                                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                                            {
                                                                emp.employee_number
                                                            }{' '}
                                                            - {emp.department} (
                                                            {emp.branch})
                                                        </div>
                                                    </td>
                                                    {days.map((d) => {
                                                        const sched =
                                                            emp.days[d.date];
                                                        return (
                                                            <td
                                                                key={d.date}
                                                                className={`border-r border-slate-200/50 px-1.5 py-2.5 text-center dark:border-slate-700/50 ${
                                                                    d.is_weekend
                                                                        ? 'bg-slate-50/30 dark:bg-slate-900/20'
                                                                        : ''
                                                                }`}
                                                            >
                                                                {sched ? (
                                                                    sched.is_off ? (
                                                                        <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                                                                            OFF
                                                                        </span>
                                                                    ) : sched.shift ? (
                                                                        <span
                                                                            className="shadow-xs inline-block rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                                                                            style={{
                                                                                backgroundColor:
                                                                                    sched
                                                                                        .shift
                                                                                        .color,
                                                                            }}
                                                                            title={`${sched.shift.name} (${sched.shift.start_time} - ${sched.shift.end_time})`}
                                                                        >
                                                                            {
                                                                                sched
                                                                                    .shift
                                                                                    .code
                                                                            }
                                                                        </span>
                                                                    ) : (
                                                                        <span className="text-slate-300 dark:text-slate-600">
                                                                            -
                                                                        </span>
                                                                    )
                                                                ) : (
                                                                    <span className="text-slate-300 dark:text-slate-600">
                                                                        -
                                                                    </span>
                                                                )}
                                                            </td>
                                                        );
                                                    })}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 2: Jadwal Kerja Saya (Personal Schedules) */}
                    {activeTab === 'personal' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {personalSchedules.length === 0 ? (
                                <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                                    Belum ada jadwal shift yang ditugaskan
                                    kepada Anda untuk bulan {monthLabel}.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 gap-3 p-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                                    {personalSchedules.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`rounded-xl border p-4 transition ${
                                                item.is_off
                                                    ? 'border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/40'
                                                    : 'shadow-xs border-indigo-100 bg-white dark:border-slate-700 dark:bg-slate-800'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                                    {item.day_name}
                                                </span>
                                                {item.is_off ? (
                                                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                                                        Libur Shift
                                                    </span>
                                                ) : item.shift ? (
                                                    <span
                                                        className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                                                        style={{
                                                            backgroundColor:
                                                                item.shift
                                                                    .color,
                                                        }}
                                                    >
                                                        {item.shift.code}
                                                    </span>
                                                ) : null}
                                            </div>
                                            <div className="mt-2 text-base font-bold text-slate-900 dark:text-slate-100">
                                                {item.formatted_date}
                                            </div>
                                            <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                                                {item.is_off
                                                    ? 'Hari Istirahat / Libur'
                                                    : item.shift
                                                      ? `${item.shift.name} (${item.shift.start_time} - ${item.shift.end_time})`
                                                      : 'Jadwal Standar'}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 3: Permohonan Tukar Shift Saya */}
                    {activeTab === 'swaps' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {personalSwapRequests.length === 0 ? (
                                <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                                    Belum ada riwayat permohonan tukar shift.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-700">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-700/50 dark:text-slate-400">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Peran
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Jadwal Pemohon
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Jadwal Rekan Ditukar
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Alasan
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Status
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Keterangan
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                            {personalSwapRequests.map((sr) => (
                                                <tr
                                                    key={sr.uuid}
                                                    className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4 text-xs font-semibold">
                                                        {sr.is_requester ? (
                                                            <span className="text-indigo-600 dark:text-indigo-400">
                                                                Pemohon
                                                            </span>
                                                        ) : (
                                                            <span className="text-emerald-600 dark:text-emerald-400">
                                                                Rekan Tujuan
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-medium text-slate-900 dark:text-slate-100">
                                                            {sr.requester_name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            {sr.requester_date}{' '}
                                                            (
                                                            {sr.requester_shift}
                                                            )
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-medium text-slate-900 dark:text-slate-100">
                                                            {sr.target_name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            {sr.target_date} (
                                                            {sr.target_shift})
                                                        </div>
                                                    </td>
                                                    <td className="max-w-xs truncate px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {sr.reason}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <span
                                                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                                sr.status ===
                                                                'approved'
                                                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                                                                    : sr.status ===
                                                                        'rejected'
                                                                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300'
                                                                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                                                            }`}
                                                        >
                                                            {sr.status_label}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400">
                                                        {sr.status ===
                                                            'approved' &&
                                                            sr.approved_by_name && (
                                                                <div>
                                                                    Disetujui:{' '}
                                                                    {
                                                                        sr.approved_by_name
                                                                    }{' '}
                                                                    (
                                                                    {
                                                                        sr.approved_at
                                                                    }
                                                                    )
                                                                </div>
                                                            )}
                                                        {sr.status ===
                                                            'rejected' &&
                                                            sr.rejection_reason && (
                                                                <div className="text-rose-600 dark:text-rose-400">
                                                                    Alasan:{' '}
                                                                    {
                                                                        sr.rejection_reason
                                                                    }
                                                                </div>
                                                            )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 4: Persetujuan Tukar Shift (Manager & HR) */}
                    {canApproveSwap && activeTab === 'approvals' && (
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
                            {pendingApprovals.length === 0 ? (
                                <div className="p-12 text-center text-slate-500 dark:text-slate-400">
                                    Tidak ada permohonan tukar shift yang
                                    menunggu persetujuan Anda saat ini.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-700">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:bg-slate-700/50 dark:text-slate-400">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Karyawan Pemohon
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Rekan Kerja Tujuan
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Alasan Pertukaran
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-6 py-3.5"
                                                >
                                                    Aksi Atasan
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                                            {pendingApprovals.map((item) => (
                                                <tr
                                                    key={item.uuid}
                                                    className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20"
                                                >
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                            {
                                                                item.requester_name
                                                            }
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            {
                                                                item.requester_number
                                                            }{' '}
                                                            -{' '}
                                                            {
                                                                item.requester_department
                                                            }
                                                        </div>
                                                        <div className="mt-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                                            Jadwal:{' '}
                                                            {
                                                                item.requester_date
                                                            }{' '}
                                                            (
                                                            {
                                                                item.requester_shift
                                                            }
                                                            )
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                            {item.target_name}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            {item.target_number}{' '}
                                                            -{' '}
                                                            {
                                                                item.target_department
                                                            }
                                                        </div>
                                                        <div className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                            Jadwal:{' '}
                                                            {item.target_date} (
                                                            {item.target_shift})
                                                        </div>
                                                    </td>
                                                    <td className="max-w-xs truncate px-6 py-4 text-slate-600 dark:text-slate-300">
                                                        {item.reason}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleApproveSwap(
                                                                        item.uuid,
                                                                    )
                                                                }
                                                                className="inline-flex min-h-[38px] items-center rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                                                            >
                                                                Setujui Swap
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setRejectingItem(
                                                                        item,
                                                                    );
                                                                    rejectForm.setData(
                                                                        'reason',
                                                                        '',
                                                                    );
                                                                }}
                                                                className="inline-flex min-h-[38px] items-center rounded-md border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm hover:bg-rose-50 dark:border-rose-700 dark:bg-slate-800 dark:text-rose-400"
                                                            >
                                                                Tolak
                                                            </button>
                                                        </div>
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

            {/* Modal Penugasan Roster Massal */}
            {isAssignModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-700">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Penugasan Roster Shift Massal
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Tugaskan jadwal shift bulanan/mingguan untuk
                                    karyawan cabang & departemen
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsAssignModalOpen(false)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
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
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <form
                            onSubmit={submitAssign}
                            className="mt-5 space-y-4"
                        >
                            {/* Pilihan Karyawan */}
                            <div>
                                <div className="flex items-center justify-between">
                                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                        Pilih Karyawan (
                                        {assignForm.data.employee_ids.length}{' '}
                                        dipilih){' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <button
                                        type="button"
                                        onClick={toggleSelectAllEmployees}
                                        className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        {assignForm.data.employee_ids.length ===
                                        rosterMatrix.length
                                            ? 'Batalkan Semua'
                                            : 'Pilih Semua Karyawan'}
                                    </button>
                                </div>
                                <div className="mt-1.5 max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-slate-200 p-2 dark:border-slate-600">
                                    {rosterMatrix.map((emp) => (
                                        <label
                                            key={emp.id}
                                            className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={assignForm.data.employee_ids.includes(
                                                    emp.id,
                                                )}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        assignForm.setData(
                                                            'employee_ids',
                                                            [
                                                                ...assignForm
                                                                    .data
                                                                    .employee_ids,
                                                                emp.id,
                                                            ],
                                                        );
                                                    } else {
                                                        assignForm.setData(
                                                            'employee_ids',
                                                            assignForm.data.employee_ids.filter(
                                                                (id) =>
                                                                    id !==
                                                                    emp.id,
                                                            ),
                                                        );
                                                    }
                                                }}
                                                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span className="font-medium">
                                                {emp.name}
                                            </span>
                                            <span className="text-slate-400">
                                                ({emp.department} - {emp.branch}
                                                )
                                            </span>
                                        </label>
                                    ))}
                                </div>
                                {assignForm.errors.employee_ids && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {assignForm.errors.employee_ids}
                                    </p>
                                )}
                            </div>

                            {/* Rentang Tanggal */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                        Tanggal Mulai{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={assignForm.data.start_date}
                                        onChange={(e) =>
                                            assignForm.setData(
                                                'start_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                        Tanggal Selesai{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={assignForm.data.end_date}
                                        onChange={(e) =>
                                            assignForm.setData(
                                                'end_date',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Tipe Penugasan */}
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Metode Pola Penugasan{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <div className="mt-1.5 grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            assignForm.setData(
                                                'assignment_type',
                                                'fixed',
                                            )
                                        }
                                        className={`min-h-[44px] rounded-lg border p-2 text-xs font-semibold ${
                                            assignForm.data.assignment_type ===
                                            'fixed'
                                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-900/40 dark:text-indigo-300'
                                                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200'
                                        }`}
                                    >
                                        Pola Shift Tetap
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            assignForm.setData(
                                                'assignment_type',
                                                'rotating',
                                            )
                                        }
                                        className={`min-h-[44px] rounded-lg border p-2 text-xs font-semibold ${
                                            assignForm.data.assignment_type ===
                                            'rotating'
                                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-900/40 dark:text-indigo-300'
                                                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200'
                                        }`}
                                    >
                                        Roster Bergilir (6-1 / 4-2)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            assignForm.setData(
                                                'assignment_type',
                                                'off',
                                            )
                                        }
                                        className={`min-h-[44px] rounded-lg border p-2 text-xs font-semibold ${
                                            assignForm.data.assignment_type ===
                                            'off'
                                                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-900/40 dark:text-indigo-300'
                                                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200'
                                        }`}
                                    >
                                        Set Libur Massal (OFF)
                                    </button>
                                </div>
                            </div>

                            {/* Pilihan Shift untuk Fixed Mode */}
                            {assignForm.data.assignment_type === 'fixed' && (
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                        Pilih Shift Kerja{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        value={assignForm.data.shift_id}
                                        onChange={(e) =>
                                            assignForm.setData(
                                                'shift_id',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                        required
                                    >
                                        {shifts.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.name} ({s.start_time} -{' '}
                                                {s.end_time})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {assignForm.data.assignment_type === 'rotating' && (
                                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-300">
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                        Siklus Rotasi:{' '}
                                    </span>
                                    Sistem akan menerapkan siklus bergilir 4
                                    hari kerja shift + 2 hari libur secara
                                    sekuensial sepanjang rentang tanggal yang
                                    dipilih.
                                </div>
                            )}

                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                                <button
                                    type="button"
                                    onClick={() => setIsAssignModalOpen(false)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={
                                        assignForm.processing ||
                                        assignForm.data.employee_ids.length ===
                                            0
                                    }
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {assignForm.processing
                                        ? 'Menyimpan...'
                                        : 'Terapkan Roster'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Pengajuan Tukar Shift */}
            {isSwapModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-700">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Pengajuan Tukar Shift Kerja
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Tukar jadwal kerja Anda dengan rekan kerja
                                    yang disetujui atasan
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsSwapModalOpen(false)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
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
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={submitSwap} className="mt-5 space-y-4">
                            {/* Jadwal Milik Pemohon */}
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Jadwal Kerja Anda yang Ingin Ditukar{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={swapForm.data.requester_schedule_id}
                                    onChange={(e) =>
                                        swapForm.setData(
                                            'requester_schedule_id',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                >
                                    <option value="">Pilih Jadwal Anda</option>
                                    {personalSchedules.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.formatted_date} ({s.day_name}) -{' '}
                                            {s.is_off ? 'Libur' : s.shift?.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Rekan Kerja Tujuan */}
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Pilih Rekan Kerja{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={swapForm.data.target_employee_id}
                                    onChange={(e) =>
                                        swapForm.setData(
                                            'target_employee_id',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                >
                                    <option value="">Pilih Rekan Kerja</option>
                                    {rosterMatrix.map((emp) => (
                                        <option key={emp.id} value={emp.id}>
                                            {emp.name} ({emp.department} -{' '}
                                            {emp.branch})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Jadwal Rekan Kerja */}
                            {swapForm.data.target_employee_id && (
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                        Pilih Tanggal / Jadwal Rekan yang
                                        Diinginkan{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <select
                                        value={swapForm.data.target_schedule_id}
                                        onChange={(e) =>
                                            swapForm.setData(
                                                'target_schedule_id',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                        required
                                    >
                                        <option value="">
                                            Pilih Jadwal Rekan
                                        </option>
                                        {(() => {
                                            const selectedEmp =
                                                rosterMatrix.find(
                                                    (e) =>
                                                        String(e.id) ===
                                                        swapForm.data
                                                            .target_employee_id,
                                                );
                                            if (!selectedEmp) return null;

                                            return Object.entries(
                                                selectedEmp.days,
                                            ).map(([date, sched]) => {
                                                if (!sched) return null;
                                                return (
                                                    <option
                                                        key={sched.id}
                                                        value={sched.id}
                                                    >
                                                        {date} -{' '}
                                                        {sched.is_off
                                                            ? 'Libur'
                                                            : sched.shift?.name}
                                                    </option>
                                                );
                                            });
                                        })()}
                                    </select>
                                </div>
                            )}

                            {/* Alasan */}
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Alasan Tukar Shift{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={swapForm.data.reason}
                                    onChange={(e) =>
                                        swapForm.setData(
                                            'reason',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Keperluan keluarga mendesak, telah berkoordinasi dengan rekan bersangkutan..."
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                                <button
                                    type="button"
                                    onClick={() => setIsSwapModalOpen(false)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={swapForm.processing}
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {swapForm.processing
                                        ? 'Mengirim...'
                                        : 'Kirim Pengajuan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Tambah Pola Shift Baru (Admin) */}
            {isShiftModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-700">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                Tambah Pola Shift Baru
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsShiftModalOpen(false)}
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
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
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={submitShift} className="mt-4 space-y-3">
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Kode Shift (Singkatan){' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={shiftForm.data.code}
                                    onChange={(e) =>
                                        shiftForm.setData(
                                            'code',
                                            e.target.value.toUpperCase(),
                                        )
                                    }
                                    placeholder="Contoh: S1, S2, NS, ML"
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Nama Shift{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={shiftForm.data.name}
                                    onChange={(e) =>
                                        shiftForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Shift Pagi, Shift Siang, Shift Malam"
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                        Jam Mulai{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="time"
                                        value={shiftForm.data.start_time}
                                        onChange={(e) =>
                                            shiftForm.setData(
                                                'start_time',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                        Jam Selesai{' '}
                                        <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                        type="time"
                                        value={shiftForm.data.end_time}
                                        onChange={(e) =>
                                            shiftForm.setData(
                                                'end_time',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Warna Badge Visual
                                </label>
                                <div className="mt-1 flex items-center gap-2">
                                    <input
                                        type="color"
                                        value={shiftForm.data.color}
                                        onChange={(e) =>
                                            shiftForm.setData(
                                                'color',
                                                e.target.value,
                                            )
                                        }
                                        className="h-9 w-14 cursor-pointer rounded border border-slate-300"
                                    />
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                        Warna yang tampil pada matriks kalender
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Cabang / Outlet Spesifik (Opsional)
                                </label>
                                <select
                                    value={shiftForm.data.branch_id}
                                    onChange={(e) =>
                                        shiftForm.setData(
                                            'branch_id',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                >
                                    <option value="">
                                        Semua Cabang (Global)
                                    </option>
                                    {branches.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-3 dark:border-slate-700">
                                <button
                                    type="button"
                                    onClick={() => setIsShiftModalOpen(false)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={shiftForm.processing}
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {shiftForm.processing
                                        ? 'Menyimpan...'
                                        : 'Simpan Shift'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Penolakan Tukar Shift */}
            {rejectingItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                            Tolak Permohonan Tukar Shift
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Pertukaran antara {rejectingItem.requester_name} (
                            {rejectingItem.requester_date}) dan{' '}
                            {rejectingItem.target_name} (
                            {rejectingItem.target_date})
                        </p>

                        <form
                            onSubmit={handleRejectSwapSubmit}
                            className="mt-4 space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-700 dark:text-slate-300">
                                    Alasan Penolakan{' '}
                                    <span className="text-rose-500">*</span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={rejectForm.data.reason}
                                    onChange={(e) =>
                                        rejectForm.setData(
                                            'reason',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Jelaskan alasan penolakan..."
                                    className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100"
                                    required
                                />
                            </div>

                            <div className="flex items-center justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setRejectingItem(null)}
                                    className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={rejectForm.processing}
                                    className="inline-flex min-h-[44px] items-center rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
                                >
                                    {rejectForm.processing
                                        ? 'Menyimpan...'
                                        : 'Tolak Permohonan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
