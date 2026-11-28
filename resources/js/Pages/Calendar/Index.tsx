import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { CalendarEvent, CalendarIndexProps } from '@/types/calendar';
import { Head, router, useForm } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';

export default function Index({
    events,
    metrics,
    currentMonth,
    filters,
    options,
    canManage,
}: CalendarIndexProps) {
    const [viewMode, setViewMode] = useState<'grid' | 'agenda'>('grid');
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
        null,
    );
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedCategoryFilters, setSelectedCategoryFilters] = useState<
        string[]
    >(
        filters.categories.length > 0
            ? filters.categories
            : [
                  'national_holiday',
                  'collective_leave',
                  'company_event',
                  'leave',
                  'training',
                  'birthday',
              ],
    );
    const [selectedDepartment, setSelectedDepartment] = useState<string>(
        filters.department_id ? String(filters.department_id) : '',
    );

    // Form Tambah Acara Perusahaan
    const createForm = useForm({
        title: '',
        category: 'meeting',
        start_time: `${currentMonth.year}-${String(currentMonth.month).padStart(2, '0')}-15T09:00`,
        end_time: `${currentMonth.year}-${String(currentMonth.month).padStart(2, '0')}-15T11:00`,
        is_all_day: false,
        location: '',
        description: '',
        department_id: '',
    });

    const handleNavigateMonth = (offset: number) => {
        let newMonth = currentMonth.month + offset;
        let newYear = currentMonth.year;

        if (newMonth > 12) {
            newMonth = 1;
            newYear += 1;
        } else if (newMonth < 1) {
            newMonth = 12;
            newYear -= 1;
        }

        router.get(
            route('calendar.index'),
            {
                year: newYear,
                month: newMonth,
                categories: selectedCategoryFilters.join(','),
                department_id: selectedDepartment || undefined,
            },
            { preserveState: true },
        );
    };

    const handleGoToday = () => {
        const today = new Date();
        router.get(
            route('calendar.index'),
            {
                year: today.getFullYear(),
                month: today.getMonth() + 1,
                categories: selectedCategoryFilters.join(','),
                department_id: selectedDepartment || undefined,
            },
            { preserveState: true },
        );
    };

    const handleCategoryToggle = (categoryKey: string) => {
        let updated: string[];
        if (selectedCategoryFilters.includes(categoryKey)) {
            updated = selectedCategoryFilters.filter((c) => c !== categoryKey);
        } else {
            updated = [...selectedCategoryFilters, categoryKey];
        }
        setSelectedCategoryFilters(updated);

        router.get(
            route('calendar.index'),
            {
                year: currentMonth.year,
                month: currentMonth.month,
                categories: updated.join(','),
                department_id: selectedDepartment || undefined,
            },
            { preserveState: true },
        );
    };

    const handleDepartmentChange = (deptId: string) => {
        setSelectedDepartment(deptId);
        router.get(
            route('calendar.index'),
            {
                year: currentMonth.year,
                month: currentMonth.month,
                categories: selectedCategoryFilters.join(','),
                department_id: deptId || undefined,
            },
            { preserveState: true },
        );
    };

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post(route('calendar.events.store'), {
            onSuccess: () => {
                setShowCreateModal(false);
                createForm.reset();
            },
        });
    };

    const handleDeleteEvent = (eventItem: CalendarEvent) => {
        if (!eventItem.uuid) return;
        if (!confirm(`Batalkan dan hapus acara "${eventItem.title}"?`)) return;

        router.delete(route('calendar.events.destroy', eventItem.uuid), {
            onSuccess: () => {
                setSelectedEvent(null);
            },
        });
    };

    // Helper: Map events to days of month
    const calendarDays = useMemo(() => {
        const days = [];
        const paddingDays = currentMonth.startDayOfWeek - 1; // 1 = Mon (0 padding), 7 = Sun (6 padding)

        // Previous month padding
        for (let i = 0; i < paddingDays; i++) {
            days.push({
                dayNumber: null,
                isCurrentMonth: false,
                dateStr: '',
                events: [],
            });
        }

        // Current month days
        const todayStr = new Date().toISOString().slice(0, 10);
        for (let d = 1; d <= currentMonth.daysInMonth; d++) {
            const dateStr = `${currentMonth.year}-${String(currentMonth.month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const dayEvents = events.filter((ev) => {
                const evStart = ev.start.slice(0, 10);
                const evEnd = ev.end.slice(0, 10);
                return dateStr >= evStart && dateStr <= evEnd;
            });

            days.push({
                dayNumber: d,
                isCurrentMonth: true,
                dateStr,
                isToday: dateStr === todayStr,
                events: dayEvents,
            });
        }

        return days;
    }, [currentMonth, events]);

    const getCategoryBadgeClass = (category: string) => {
        switch (category) {
            case 'national_holiday':
                return 'bg-red-100 text-red-800 border border-red-200 dark:bg-red-950/70 dark:text-red-200 dark:border-red-800';
            case 'collective_leave':
                return 'bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-800';
            case 'company_event':
                return 'bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-950/70 dark:text-blue-200 dark:border-blue-800';
            case 'leave':
                return 'bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800';
            case 'training':
                return 'bg-orange-100 text-orange-800 border border-orange-200 dark:bg-orange-950/70 dark:text-orange-200 dark:border-orange-800';
            case 'birthday':
                return 'bg-pink-100 text-pink-800 border border-pink-200 dark:bg-pink-950/70 dark:text-pink-200 dark:border-pink-800';
            default:
                return 'bg-gray-100 text-gray-800 border border-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700';
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold leading-tight text-gray-900 dark:text-gray-100">
                            Kalender Acara & Libur Nasional
                        </h2>
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                            Sinkronisasi terpadu agenda perusahaan, libur resmi
                            SKB 3 Menteri, cuti karyawan, dan pelatihan dinas.
                        </p>
                    </div>
                    {canManage && (
                        <button
                            type="button"
                            onClick={() => setShowCreateModal(true)}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:bg-blue-600 dark:hover:bg-blue-500"
                        >
                            <svg
                                className="mr-2 h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 4v16m8-8H4"
                                />
                            </svg>
                            Tambah Acara Perusahaan
                        </button>
                    )}
                </div>
            }
        >
            <Head title="Kalender Acara & Libur Nasional" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {/* Ringkasan Metrik Kalender */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                Total Agenda
                            </span>
                            <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-gray-100">
                                {metrics.total_events}
                            </p>
                            <p className="text-xs text-gray-400">
                                Bulan {currentMonth.monthName}
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                                Libur & Cuti Bersama
                            </span>
                            <p className="mt-1 text-2xl font-bold text-red-600 dark:text-red-400">
                                {metrics.holiday_count}
                            </p>
                            <p className="text-xs text-gray-400">
                                Hari libur resmi
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                Acara Kantor
                            </span>
                            <p className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400">
                                {metrics.company_event_count}
                            </p>
                            <p className="text-xs text-gray-400">
                                Rapat & Townhall
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                Cuti Disetujui
                            </span>
                            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                {metrics.leave_count}
                            </p>
                            <p className="text-xs text-gray-400">
                                Karyawan cuti
                            </p>
                        </div>

                        <div className="col-span-2 rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-800 sm:col-span-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-pink-600 dark:text-pink-400">
                                Ulang Tahun
                            </span>
                            <p className="mt-1 text-2xl font-bold text-pink-600 dark:text-pink-400">
                                {metrics.birthday_count}
                            </p>
                            <p className="text-xs text-gray-400">
                                Karyawan ultah
                            </p>
                        </div>
                    </div>

                    {/* Toolbar Navigasi Bulan & Filter */}
                    <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            {/* Tombol Navigasi Bulan */}
                            <div className="flex items-center space-x-2">
                                <button
                                    type="button"
                                    onClick={() => handleNavigateMonth(-1)}
                                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                    aria-label="Bulan sebelumnya"
                                >
                                    <svg
                                        className="h-5 w-5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M15 19l-7-7 7-7"
                                        />
                                    </svg>
                                </button>
                                <button
                                    type="button"
                                    onClick={handleGoToday}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                >
                                    Hari Ini
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleNavigateMonth(1)}
                                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                    aria-label="Bulan berikutnya"
                                >
                                    <svg
                                        className="h-5 w-5"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M9 5l7 7-7 7"
                                        />
                                    </svg>
                                </button>
                                <h3 className="ml-2 text-lg font-bold text-gray-900 dark:text-gray-100">
                                    {currentMonth.monthName}
                                </h3>
                            </div>

                            {/* View Mode Toggle: Grid vs Agenda */}
                            <div className="flex items-center space-x-2">
                                <div className="inline-flex rounded-md shadow-sm">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('grid')}
                                        className={`inline-flex min-h-[44px] items-center rounded-l-md border px-4 py-2 text-xs font-semibold ${
                                            viewMode === 'grid'
                                                ? 'border-blue-600 bg-blue-600 text-white'
                                                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                                        }`}
                                    >
                                        Kalender
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('agenda')}
                                        className={`inline-flex min-h-[44px] items-center rounded-r-md border-b border-r border-t px-4 py-2 text-xs font-semibold ${
                                            viewMode === 'agenda'
                                                ? 'border-blue-600 bg-blue-600 text-white'
                                                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200'
                                        }`}
                                    >
                                        Daftar Agenda
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Filter Kategori & Departemen */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3 text-xs dark:border-gray-700">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-gray-600 dark:text-gray-400">
                                    Filter:
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCategoryToggle('national_holiday')
                                    }
                                    className={`inline-flex min-h-[36px] items-center rounded-full px-3 py-1 font-medium transition ${
                                        selectedCategoryFilters.includes(
                                            'national_holiday',
                                        )
                                            ? 'border border-red-300 bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200'
                                            : 'border border-gray-200 bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                                    }`}
                                >
                                    ● Libur Nasional
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCategoryToggle('collective_leave')
                                    }
                                    className={`inline-flex min-h-[36px] items-center rounded-full px-3 py-1 font-medium transition ${
                                        selectedCategoryFilters.includes(
                                            'collective_leave',
                                        )
                                            ? 'border border-amber-300 bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200'
                                            : 'border border-gray-200 bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                                    }`}
                                >
                                    ● Cuti Bersama
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCategoryToggle('company_event')
                                    }
                                    className={`inline-flex min-h-[36px] items-center rounded-full px-3 py-1 font-medium transition ${
                                        selectedCategoryFilters.includes(
                                            'company_event',
                                        )
                                            ? 'border border-blue-300 bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                                            : 'border border-gray-200 bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                                    }`}
                                >
                                    ● Acara Kantor
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCategoryToggle('leave')
                                    }
                                    className={`inline-flex min-h-[36px] items-center rounded-full px-3 py-1 font-medium transition ${
                                        selectedCategoryFilters.includes(
                                            'leave',
                                        )
                                            ? 'border border-emerald-300 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
                                            : 'border border-gray-200 bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                                    }`}
                                >
                                    ● Cuti Karyawan
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCategoryToggle('training')
                                    }
                                    className={`inline-flex min-h-[36px] items-center rounded-full px-3 py-1 font-medium transition ${
                                        selectedCategoryFilters.includes(
                                            'training',
                                        )
                                            ? 'border border-orange-300 bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200'
                                            : 'border border-gray-200 bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                                    }`}
                                >
                                    ● Pelatihan
                                </button>
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleCategoryToggle('birthday')
                                    }
                                    className={`inline-flex min-h-[36px] items-center rounded-full px-3 py-1 font-medium transition ${
                                        selectedCategoryFilters.includes(
                                            'birthday',
                                        )
                                            ? 'border border-pink-300 bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200'
                                            : 'border border-gray-200 bg-gray-100 text-gray-400 dark:bg-gray-800 dark:text-gray-500'
                                    }`}
                                >
                                    ● Ulang Tahun
                                </button>
                            </div>

                            {/* Dropdown Departemen */}
                            <div className="flex items-center space-x-2">
                                <label
                                    htmlFor="dept_filter"
                                    className="whitespace-nowrap font-medium text-gray-600 dark:text-gray-400"
                                >
                                    Departemen:
                                </label>
                                <select
                                    id="dept_filter"
                                    value={selectedDepartment}
                                    onChange={(e) =>
                                        handleDepartmentChange(e.target.value)
                                    }
                                    className="min-h-[38px] rounded-md border-gray-300 text-xs shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                >
                                    <option value="">Semua Departemen</option>
                                    {options.departments.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.name} ({d.code})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Tampilan Kalender (Grid Mode) */}
                    {viewMode === 'grid' && (
                        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            {/* Hari dalam Seminggu Header */}
                            <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50 text-center text-xs font-semibold text-gray-600 dark:border-gray-700 dark:bg-gray-900/60 dark:text-gray-300">
                                <div className="py-2.5">Senin</div>
                                <div className="py-2.5">Selasa</div>
                                <div className="py-2.5">Rabu</div>
                                <div className="py-2.5">Kamis</div>
                                <div className="py-2.5">Jumat</div>
                                <div className="py-2.5 text-red-600 dark:text-red-400">
                                    Sabtu
                                </div>
                                <div className="py-2.5 text-red-600 dark:text-red-400">
                                    Minggu
                                </div>
                            </div>

                            {/* Grid Hari Kalender */}
                            <div className="grid auto-rows-fr grid-cols-7 divide-x divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                                {calendarDays.map((cell, idx) => (
                                    <div
                                        key={idx}
                                        className={`min-h-[110px] p-2 transition ${
                                            !cell.isCurrentMonth
                                                ? 'bg-gray-50/50 dark:bg-gray-900/20'
                                                : cell.isToday
                                                  ? 'bg-blue-50/40 dark:bg-blue-950/20'
                                                  : 'hover:bg-gray-50/50 dark:hover:bg-gray-700/30'
                                        }`}
                                    >
                                        {cell.dayNumber && (
                                            <div className="mb-1 flex items-center justify-between">
                                                <span
                                                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                                                        cell.isToday
                                                            ? 'bg-blue-600 text-white'
                                                            : 'text-gray-700 dark:text-gray-300'
                                                    }`}
                                                >
                                                    {cell.dayNumber}
                                                </span>
                                                {cell.events.length > 0 && (
                                                    <span className="text-[10px] text-gray-400">
                                                        {cell.events.length}{' '}
                                                        acara
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        {/* Event Pills */}
                                        <div className="space-y-1 overflow-hidden">
                                            {cell.events
                                                .slice(0, 3)
                                                .map((ev) => (
                                                    <button
                                                        key={ev.id}
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedEvent(ev)
                                                        }
                                                        className={`w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium transition ${getCategoryBadgeClass(
                                                            ev.category,
                                                        )}`}
                                                        title={`${ev.category_label}: ${ev.title}`}
                                                    >
                                                        {ev.title}
                                                    </button>
                                                ))}
                                            {cell.events.length > 3 && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedEvent(
                                                            cell.events[0],
                                                        )
                                                    }
                                                    className="w-full text-center text-[10px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                                                >
                                                    +{cell.events.length - 3}{' '}
                                                    lainnya
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Tampilan Daftar Agenda (Agenda Mode) */}
                    {viewMode === 'agenda' && (
                        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-800">
                            <h4 className="mb-4 text-sm font-bold text-gray-900 dark:text-gray-100">
                                Rincian Agenda Bulan {currentMonth.monthName} (
                                {events.length} Jadwal Terjadwal)
                            </h4>

                            {events.length === 0 ? (
                                <div className="py-12 text-center text-sm text-gray-500 dark:text-gray-400">
                                    Tidak ada jadwal acara, libur, atau cuti
                                    pada kriteria filter bulan ini.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {events.map((ev) => (
                                        <div
                                            key={ev.id}
                                            onClick={() => setSelectedEvent(ev)}
                                            className="flex cursor-pointer flex-col justify-between gap-3 rounded-lg border border-gray-200 p-4 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50 sm:flex-row sm:items-center"
                                        >
                                            <div className="space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${getCategoryBadgeClass(ev.category)}`}
                                                    >
                                                        {ev.category_label}
                                                    </span>
                                                    <h5 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                                        {ev.title}
                                                    </h5>
                                                </div>
                                                {ev.description && (
                                                    <p className="text-xs text-gray-600 dark:text-gray-300">
                                                        {ev.description}
                                                    </p>
                                                )}
                                                {ev.location && (
                                                    <p className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                                        <svg
                                                            className="h-3.5 w-3.5"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            stroke="currentColor"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                                            />
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                strokeWidth={2}
                                                                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                                            />
                                                        </svg>
                                                        {ev.location}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="whitespace-nowrap text-right text-xs">
                                                <div className="font-semibold text-gray-900 dark:text-gray-100">
                                                    {ev.start.slice(0, 10)}
                                                    {ev.start.slice(0, 10) !==
                                                        ev.end.slice(0, 10) &&
                                                        ` s.d. ${ev.end.slice(0, 10)}`}
                                                </div>
                                                <div className="text-[11px] text-gray-500 dark:text-gray-400">
                                                    {ev.is_all_day
                                                        ? 'Sepanjang Hari'
                                                        : `${ev.start.slice(11, 16)} - ${ev.end.slice(11, 16)} WIB`}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Detail Acara */}
            {selectedEvent && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-event-title"
                >
                    <div className="relative w-full max-w-lg rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-700">
                            <span
                                className={`inline-flex items-center rounded px-2.5 py-1 text-xs font-semibold ${getCategoryBadgeClass(selectedEvent.category)}`}
                            >
                                {selectedEvent.category_label}
                            </span>
                            <button
                                type="button"
                                onClick={() => setSelectedEvent(null)}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-slate-600 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:text-slate-300 dark:hover:text-white"
                                aria-label="Tutup modal"
                            >
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <div className="mt-4 space-y-3">
                            <h3
                                id="modal-event-title"
                                className="text-lg font-bold text-gray-900 dark:text-gray-100"
                            >
                                {selectedEvent.title}
                            </h3>

                            <div className="space-y-2 rounded-lg bg-gray-50 p-4 text-xs dark:bg-gray-900/60">
                                <div>
                                    <span className="font-semibold text-gray-500 dark:text-gray-400">
                                        Waktu Pelaksanaan:
                                    </span>
                                    <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                        {selectedEvent.start.slice(0, 10)}
                                        {selectedEvent.start.slice(0, 10) !==
                                            selectedEvent.end.slice(0, 10) &&
                                            ` s.d. ${selectedEvent.end.slice(0, 10)}`}{' '}
                                        (
                                        {selectedEvent.is_all_day
                                            ? 'Sepanjang Hari'
                                            : `${selectedEvent.start.slice(11, 16)} - ${selectedEvent.end.slice(11, 16)} WIB`}
                                        )
                                    </p>
                                </div>
                                {selectedEvent.location && (
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Lokasi / Tautan:
                                        </span>
                                        <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                            {selectedEvent.location}
                                        </p>
                                    </div>
                                )}
                                {selectedEvent.description && (
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Keterangan:
                                        </span>
                                        <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                            {selectedEvent.description}
                                        </p>
                                    </div>
                                )}
                                {selectedEvent.metadata?.organizer && (
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Penyelenggara:
                                        </span>
                                        <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                            {selectedEvent.metadata.organizer}
                                        </p>
                                    </div>
                                )}
                                {selectedEvent.metadata?.department && (
                                    <div>
                                        <span className="font-semibold text-gray-500 dark:text-gray-400">
                                            Departemen Khusus:
                                        </span>
                                        <p className="mt-0.5 text-gray-900 dark:text-gray-100">
                                            {selectedEvent.metadata.department}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
                            {canManage &&
                            selectedEvent.category === 'company_event' ? (
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleDeleteEvent(selectedEvent)
                                    }
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-red-300 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 shadow-sm hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300"
                                >
                                    Batalkan Acara
                                </button>
                            ) : (
                                <span />
                            )}
                            <button
                                type="button"
                                onClick={() => setSelectedEvent(null)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Tambah Acara Perusahaan */}
            {showCreateModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-create-title"
                >
                    <div className="relative w-full max-w-xl rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800">
                        <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-700">
                            <div>
                                <h3
                                    id="modal-create-title"
                                    className="text-lg font-bold text-gray-900 dark:text-gray-100"
                                >
                                    Tambah Agenda Acara Perusahaan
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    Jadwalkan rapat, townhall, pelatihan, atau
                                    kegiatan kantor pada kalender perusahaan.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(false)}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-slate-600 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:text-slate-300 dark:hover:text-white"
                                aria-label="Tutup modal"
                            >
                                <svg
                                    className="h-6 w-6"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <form
                            onSubmit={handleCreateSubmit}
                            className="mt-4 space-y-4"
                        >
                            <div>
                                <label
                                    htmlFor="title"
                                    className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                >
                                    Judul Acara / Pertemuan{' '}
                                    <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="title"
                                    type="text"
                                    required
                                    placeholder="cth. All-Hands Townhall Q1 2026"
                                    value={createForm.data.title}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'title',
                                            e.target.value,
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                />
                                {createForm.errors.title && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {createForm.errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="category"
                                        className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                    >
                                        Kategori Acara{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        id="category"
                                        required
                                        value={createForm.data.category}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'category',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        {options.event_categories.map((cat) => (
                                            <option
                                                key={cat.value}
                                                value={cat.value}
                                            >
                                                {cat.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label
                                        htmlFor="department_id"
                                        className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                    >
                                        Departemen Terkait (Opsional)
                                    </label>
                                    <select
                                        id="department_id"
                                        value={createForm.data.department_id}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'department_id',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    >
                                        <option value="">
                                            Semua Departemen (Seluruh Kantor)
                                        </option>
                                        {options.departments.map((d) => (
                                            <option key={d.id} value={d.id}>
                                                {d.name} ({d.code})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="start_time"
                                        className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                    >
                                        Waktu Mulai{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        id="start_time"
                                        type="datetime-local"
                                        required
                                        value={createForm.data.start_time}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'start_time',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    />
                                    {createForm.errors.start_time && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {createForm.errors.start_time}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="end_time"
                                        className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                    >
                                        Waktu Selesai{' '}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        id="end_time"
                                        type="datetime-local"
                                        required
                                        value={createForm.data.end_time}
                                        onChange={(e) =>
                                            createForm.setData(
                                                'end_time',
                                                e.target.value,
                                            )
                                        }
                                        className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                    />
                                    {createForm.errors.end_time && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {createForm.errors.end_time}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center space-x-2">
                                <input
                                    id="is_all_day"
                                    type="checkbox"
                                    checked={createForm.data.is_all_day}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'is_all_day',
                                            e.target.checked,
                                        )
                                    }
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900"
                                />
                                <label
                                    htmlFor="is_all_day"
                                    className="text-xs text-gray-700 dark:text-gray-300"
                                >
                                    Acara Sepanjang Hari (All Day Event)
                                </label>
                            </div>

                            <div>
                                <label
                                    htmlFor="location"
                                    className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                >
                                    Lokasi / Tautan Ruang Virtual (Opsional)
                                </label>
                                <input
                                    id="location"
                                    type="text"
                                    placeholder="cth. Auditorium Lt. 5 / Google Meet: meet.google.com/xyz"
                                    value={createForm.data.location}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'location',
                                            e.target.value,
                                        )
                                    }
                                    className="min-h-[44px] w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="description"
                                    className="mb-1 block text-xs font-semibold text-gray-700 dark:text-gray-300"
                                >
                                    Deskripsi / Agenda Acara (Opsional)
                                </label>
                                <textarea
                                    id="description"
                                    rows={3}
                                    placeholder="Tuliskan gambaran ringkas topik rapat, persiapan peserta, atau susunan acara..."
                                    value={createForm.data.description}
                                    onChange={(e) =>
                                        createForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100"
                                />
                            </div>

                            <div className="flex justify-end space-x-2 border-t border-gray-200 pt-3 dark:border-gray-700">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={createForm.processing}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
                                >
                                    {createForm.processing
                                        ? 'Menyimpan...'
                                        : 'Jadwalkan Acara'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
