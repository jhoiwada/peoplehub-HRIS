import { Transition } from '@headlessui/react';
import { router } from '@inertiajs/react';
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';

export interface CommandItem {
    id: string;
    title: string;
    description: string;
    category: string;
    route: string;
    keywords: string[];
}

const MODULES_DIRECTORY: CommandItem[] = [
    // 1. Kepegawaian
    {
        id: 'employees',
        title: 'Daftar Karyawan',
        description:
            'Kelola direktori profil pegawai, NIK terenkripsi, dan struktur organisasi',
        category: 'Kepegawaian',
        route: 'employees.index',
        keywords: [
            'karyawan',
            'pegawai',
            'staff',
            'profil',
            'biodata',
            'nik',
            'import',
        ],
    },
    {
        id: 'contracts',
        title: 'Kontrak PKWT & Kerja',
        description:
            'Pemantauan masa berlaku kontrak, peringatan jatuh tempo, dan perpanjangan',
        category: 'Kepegawaian',
        route: 'contracts.index',
        keywords: [
            'kontrak',
            'pkwt',
            'perjanjian',
            'habis kontrak',
            'masa kerja',
        ],
    },
    {
        id: 'checklists',
        title: 'Checklist Onboarding & Offboarding',
        description:
            'Alur serah terima inventaris, perangkat IT, dan administrasi karyawan',
        category: 'Kepegawaian',
        route: 'checklists.index',
        keywords: [
            'checklist',
            'onboarding',
            'offboarding',
            'tugas',
            'serah terima',
        ],
    },
    {
        id: 'letters',
        title: 'Surat Keterangan Kerja & Paklaring',
        description:
            'Penerbitan surat kerja aktif untuk KPR, visa, dan surat pengalaman kerja',
        category: 'Kepegawaian',
        route: 'employment-letters.index',
        keywords: [
            'surat',
            'paklaring',
            'keterangan kerja',
            'kpr',
            'visa',
            'pengalaman',
        ],
    },
    {
        id: 'change-requests',
        title: 'Persetujuan Ubah Data Profil',
        description:
            'Verifikasi permohonan pembaruan rekening bank dan kontak mandiri karyawan',
        category: 'Kepegawaian',
        route: 'profile.change-requests.index',
        keywords: [
            'ubah data',
            'rekening',
            'kontak',
            'perubahan profil',
            'verifikasi',
        ],
    },

    // 2. Waktu & Kehadiran
    {
        id: 'attendance',
        title: 'Presensi GPS & Log Kehadiran',
        description:
            'Clock-in dan clock-out berbasis koordinat geofencing cabang dan riwayat presensi',
        category: 'Kehadiran',
        route: 'attendance.index',
        keywords: [
            'presensi',
            'absen',
            'kehadiran',
            'gps',
            'clock in',
            'clock out',
            'geofence',
        ],
    },
    {
        id: 'corrections',
        title: 'Koreksi Kehadiran',
        description:
            'Pengajuan penyesuaian jam presensi riil jika terkendala teknis atau lupa tap',
        category: 'Kehadiran',
        route: 'attendance.corrections.index',
        keywords: [
            'koreksi',
            'adjustment',
            'lupa absen',
            'perbaikan jam',
            'hadir',
        ],
    },
    {
        id: 'roster',
        title: 'Roster Shift & Jadwal Kerja',
        description:
            'Penjadwalan shift bergilir (Pagi/Siang/Malam) dan permohonan tukar shift',
        category: 'Kehadiran',
        route: 'attendance.roster.index',
        keywords: [
            'shift',
            'roster',
            'jadwal kerja',
            'tukar shift',
            'pola kerja',
        ],
    },
    {
        id: 'leave',
        title: 'Manajemen Cuti & Izin',
        description:
            'Pengajuan cuti tahunan, izin sakit, saldo ledger, dan persetujuan bertingkat',
        category: 'Kehadiran',
        route: 'leave.index',
        keywords: [
            'cuti',
            'izin',
            'sakit',
            'libur',
            'saldo cuti',
            'permohonan cuti',
        ],
    },
    {
        id: 'overtime',
        title: 'Persetujuan Lembur Mandiri (SPL)',
        description:
            'Kalkulasi tarif lembur statuter Kepmenaker 102/2004 dan verifikasi atasan',
        category: 'Kehadiran',
        route: 'overtime.index',
        keywords: ['lembur', 'spl', 'surat lembur', 'upah lembur', 'overtime'],
    },
    {
        id: 'overtime-bulk',
        title: 'Penugasan Lembur Massal & Proyek',
        description:
            'Surat perintah lembur kolektif divisi dengan alokasi anggaran proyek khusus',
        category: 'Kehadiran',
        route: 'overtime.bulk.index',
        keywords: [
            'lembur massal',
            'spl massal',
            'anggaran lembur',
            'proyek',
            'overtime bulk',
        ],
    },
    {
        id: 'toil',
        title: 'Kompensasi Waktu Istirahat (TOIL)',
        description:
            'Akrual jam pengganti dari lembur dan penukaran cuti istirahat',
        category: 'Kehadiran',
        route: 'overtime.toil.index',
        keywords: [
            'toil',
            'time off in lieu',
            'istirahat pengganti',
            'kompensasi jam',
        ],
    },

    // 3. Penggajian & Finansial
    {
        id: 'payroll',
        title: 'Penggajian & PPh 21 TER',
        description:
            'Kalkulasi gaji otomatis, potongan BPJS Kesehatan/TK, dan slip gaji resmi',
        category: 'Penggajian',
        route: 'payroll.index',
        keywords: [
            'gaji',
            'payroll',
            'slip gaji',
            'pph 21',
            'bpjs',
            'take home pay',
            'upah',
        ],
    },
    {
        id: 'reimbursement',
        title: 'Klaim Biaya & Reimbursement',
        description:
            'Penggantian biaya kesehatan, transportasi, dan operasional dengan bukti struk',
        category: 'Penggajian',
        route: 'reimbursement.index',
        keywords: [
            'klaim',
            'reimbursement',
            'biaya',
            'medis',
            'rawat jalan',
            'struk',
        ],
    },

    // 4. Talenta & Pengembangan
    {
        id: 'trainings',
        title: 'Pelatihan & Sertifikasi Profesi',
        description:
            'Pengajuan workshop keahlian, pencatatan sertifikat resmi, dan masa berlaku',
        category: 'Talenta',
        route: 'trainings.index',
        keywords: [
            'pelatihan',
            'training',
            'sertifikasi',
            'sertifikat',
            'kursus',
            'kompetensi',
        ],
    },
    {
        id: 'performance',
        title: 'Penilaian Kinerja & Evaluasi KPI',
        description:
            'Pengisian self-appraisal, review atasan, dan skor bobot pencapaian target',
        category: 'Talenta',
        route: 'performance.index',
        keywords: [
            'kinerja',
            'kpi',
            'appraisal',
            'evaluasi',
            'penilaian',
            'grade',
        ],
    },
    {
        id: 'recruitment',
        title: 'Rekrutmen & Pelamar (ATS)',
        description:
            'Pembukaan lowongan, seleksi berkas, jadwal wawancara, dan konversi ke karyawan',
        category: 'Talenta',
        route: 'recruitment.jobs.index',
        keywords: [
            'rekrutmen',
            'ats',
            'lowongan',
            'pelamar',
            'wawancara',
            'interview',
            'hiring',
        ],
    },
    {
        id: 'discipline',
        title: 'Surat Peringatan & Disiplin (SP)',
        description:
            'Penerbitan surat teguran dan sanksi bertingkat SP-1/SP-2/SP-3 UU Ketenagakerjaan',
        category: 'Talenta',
        route: 'discipline.index',
        keywords: [
            'sp',
            'peringatan',
            'disiplin',
            'teguran',
            'sanksi',
            'surat peringatan',
        ],
    },

    // 5. Tata Kelola & Layanan
    {
        id: 'assets',
        title: 'Aset & Inventaris Perusahaan',
        description:
            'Pencatatan laptop kerja, kendaraan operasional, peminjaman, dan audit kondisi',
        category: 'Tata Kelola',
        route: 'assets.index',
        keywords: [
            'aset',
            'inventaris',
            'laptop',
            'kendaraan',
            'perangkat',
            'peminjaman',
        ],
    },
    {
        id: 'business-trips',
        title: 'Perjalanan Dinas & SPPD',
        description:
            'Surat perintah tugas resmi, uang muka, per diem harian, dan pertanggungjawaban',
        category: 'Tata Kelola',
        route: 'business-trips.index',
        keywords: [
            'sppd',
            'dinas',
            'perjalanan dinas',
            'tugas luar',
            'tiket pesawat',
            'per diem',
        ],
    },
    {
        id: 'helpdesk',
        title: 'Helpdesk & WBS Anonim',
        description:
            'Tiket pengaduan fasilitas kantor dan pelaporan whistleblowing terproteksi rahasia',
        category: 'Tata Kelola',
        route: 'helpdesk.index',
        keywords: [
            'helpdesk',
            'pengaduan',
            'wbs',
            'whistleblowing',
            'tiket',
            'keluhan',
            'laporan',
        ],
    },
    {
        id: 'surveys',
        title: 'Survei Kepuasan & Pulse eNPS',
        description:
            'Kuesioner sentimen karyawan dengan skor Net Promoter Score dan umpan balik',
        category: 'Tata Kelola',
        route: 'surveys.index',
        keywords: [
            'survei',
            'survey',
            'enps',
            'kepuasan',
            'pulse',
            'kuesioner',
            'keterikatan',
        ],
    },
    {
        id: 'exit-interviews',
        title: 'Wawancara Pengunduran Diri (Exit)',
        description:
            'Kuesioner offboarding karyawan, analisis retensi, dan wawancara akhir',
        category: 'Tata Kelola',
        route: 'exit-interviews.index',
        keywords: [
            'exit interview',
            'resign',
            'pengunduran diri',
            'offboarding',
            'turnover',
        ],
    },
    {
        id: 'calendar',
        title: 'Kalender & Libur Nasional',
        description:
            'Agenda acara perusahaan terpadu dan hari libur resmi SKB 3 Menteri',
        category: 'Tata Kelola',
        route: 'calendar.index',
        keywords: [
            'kalender',
            'libur nasional',
            'skb 3 menteri',
            'agenda',
            'acara',
            'cuti bersama',
        ],
    },
    {
        id: 'announcements',
        title: 'Pengumuman Perusahaan',
        description:
            'Siaran berita resmi direksi, kebijakan baru, dan tracking pembacaan',
        category: 'Tata Kelola',
        route: 'announcements.index',
        keywords: [
            'pengumuman',
            'berita',
            'kebijakan',
            'broadcast',
            'informasi',
        ],
    },
    {
        id: 'analytics',
        title: 'Analitik SDM & Turnover',
        description:
            'Metrik headcount, rasio turnover bulanan/tahunan, dan ekspor laporan CSV',
        category: 'Tata Kelola',
        route: 'analytics.index',
        keywords: [
            'analitik',
            'turnover',
            'headcount',
            'demografi',
            'laporan',
            'statistik',
        ],
    },
    {
        id: 'audit',
        title: 'Log Audit Keamanan & Aktivitas',
        description:
            'Rekam jejak aktivitas pengguna immutable dan audit trail kepatuhan',
        category: 'Tata Kelola',
        route: 'audit.index',
        keywords: ['audit', 'log', 'keamanan', 'riwayat', 'aktivitas', 'jejak'],
    },
    {
        id: 'approvals',
        title: 'Pusat Persetujuan Terpadu',
        description:
            'Kotak masuk persetujuan lintas modul (cuti, lembur, koreksi, klaim, dinas)',
        category: 'Utama',
        route: 'approvals.index',
        keywords: ['approval', 'persetujuan', 'setujui', 'tolak', 'antrean'],
    },
    {
        id: 'org-chart',
        title: 'Bagan Organisasi Interaktif',
        description:
            'Peta struktur pelaporan atasan-bawahan per cabang dan divisi',
        category: 'Kepegawaian',
        route: 'organization.chart',
        keywords: ['org chart', 'bagan', 'struktur', 'hierarki', 'atasan'],
    },
    {
        id: 'org-master',
        title: 'Master Cabang, Divisi & Jabatan',
        description:
            'Pengaturan koordinat geofence cabang, struktur divisi, dan daftar jabatan',
        category: 'Kepegawaian',
        route: 'organization.master.index',
        keywords: [
            'cabang',
            'divisi',
            'departemen',
            'jabatan',
            'geofence',
            'master',
        ],
    },
    {
        id: 'security-roles',
        title: 'Peran & Matriks Hak Akses',
        description:
            'Kelola penugasan role pengguna dan tinjau matriks izin RBAC sistem',
        category: 'Tata Kelola',
        route: 'security.roles.index',
        keywords: ['role', 'permission', 'izin', 'akses', 'keamanan', 'rbac'],
    },
];

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CommandPalette({
    isOpen,
    onClose,
}: CommandPaletteProps) {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    // Filter items based on title, description, category, and keywords
    const filteredModules = useMemo(() => {
        const cleanQuery = query.toLowerCase().trim();
        if (!cleanQuery) return MODULES_DIRECTORY;

        return MODULES_DIRECTORY.filter((item) => {
            return (
                item.title.toLowerCase().includes(cleanQuery) ||
                item.description.toLowerCase().includes(cleanQuery) ||
                item.category.toLowerCase().includes(cleanQuery) ||
                item.keywords.some((kw) =>
                    kw.toLowerCase().includes(cleanQuery),
                )
            );
        });
    }, [query]);

    // Reset selection when results change
    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    const handleSelect = useCallback(
        (item: CommandItem) => {
            onClose();
            if (route().has(item.route)) {
                router.visit(route(item.route));
            }
        },
        [onClose],
    );

    // Handle Keyboard Navigation
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                    prev + 1 < filteredModules.length ? prev + 1 : 0,
                );
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                    prev > 0 ? prev - 1 : filteredModules.length - 1,
                );
            } else if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredModules[selectedIndex]) {
                    handleSelect(filteredModules[selectedIndex]);
                }
            } else if (e.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, filteredModules, selectedIndex, handleSelect, onClose]);

    return (
        <Transition show={isOpen} as={Fragment}>
            <div className="fixed inset-0 z-50 overflow-y-auto p-4 sm:p-6 md:p-20">
                {/* Backdrop */}
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div
                        className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
                        onClick={onClose}
                    />
                </Transition.Child>

                {/* Dialog Panel */}
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0 scale-95"
                    enterTo="opacity-100 scale-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100 scale-100"
                    leaveTo="opacity-0 scale-95"
                >
                    <div className="mx-auto max-w-2xl transform divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-black/5 transition-all dark:divide-slate-800 dark:bg-slate-900 dark:ring-white/10">
                        {/* Search Input Bar */}
                        <div className="relative flex items-center px-4 py-3 sm:px-6">
                            <svg
                                className="h-5 w-5 shrink-0 text-[#064E3B] dark:text-emerald-400"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            <input
                                type="text"
                                autoFocus
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Cari modul atau fitur... (contoh: gaji, cuti, lembur, approval, org chart)"
                                className="w-full border-0 bg-transparent px-3 py-1.5 text-sm font-medium text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-0 dark:text-white dark:placeholder-slate-400"
                            />
                            <button
                                type="button"
                                onClick={onClose}
                                className="inline-flex min-h-[36px] items-center rounded-md border border-slate-200 bg-[#FAF9F6] px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            >
                                Esc
                            </button>
                        </div>

                        {/* Results List */}
                        <div className="max-h-96 overflow-y-auto p-2">
                            {filteredModules.length === 0 ? (
                                <div className="py-10 text-center text-sm text-slate-600 dark:text-slate-300">
                                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                                        Tidak ada modul yang cocok
                                    </p>
                                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                                        Coba gunakan kata kunci umum seperti
                                        'karyawan', 'cuti', atau 'gaji'
                                    </p>
                                </div>
                            ) : (
                                <ul className="space-y-1">
                                    {filteredModules.map((item, idx) => {
                                        const isSelected =
                                            idx === selectedIndex;
                                        return (
                                            <li
                                                key={item.id}
                                                onClick={() =>
                                                    handleSelect(item)
                                                }
                                                onMouseEnter={() =>
                                                    setSelectedIndex(idx)
                                                }
                                                className={`group flex cursor-pointer items-start justify-between rounded-xl px-4 py-2.5 transition ${
                                                    isSelected
                                                        ? 'bg-[#ECFDF5] text-slate-900 dark:bg-emerald-950/40 dark:text-white'
                                                        : 'text-slate-700 hover:bg-[#FAF9F6] dark:text-slate-300 dark:hover:bg-slate-800/60'
                                                }`}
                                            >
                                                <div className="flex-1 pr-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                                            {item.title}
                                                        </span>
                                                        <span
                                                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                                                isSelected
                                                                    ? 'bg-[#064E3B] text-white'
                                                                    : 'bg-[#F4F1EA] text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                            }`}
                                                        >
                                                            {item.category}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-600 dark:text-slate-400">
                                                        {item.description}
                                                    </p>
                                                </div>

                                                <div className="flex shrink-0 items-center self-center text-xs text-[#064E3B] dark:text-emerald-400">
                                                    <span
                                                        className={`text-xs ${isSelected ? 'opacity-100' : 'opacity-0'} transition-opacity`}
                                                    >
                                                        Buka &rarr;
                                                    </span>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>

                        {/* Footer Tips */}
                        <div className="flex items-center justify-between bg-[#FAF9F6] px-4 py-2 text-[11px] text-slate-600 dark:bg-slate-800/40 dark:text-slate-300">
                            <div className="flex items-center gap-3">
                                <span>
                                    <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        &uarr;&darr;
                                    </kbd>{' '}
                                    Navigasi
                                </span>
                                <span>
                                    <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-semibold text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        Enter
                                    </kbd>{' '}
                                    Pilih
                                </span>
                            </div>
                            <span>Navigasi Cepat PeopleHub</span>
                        </div>
                    </div>
                </Transition.Child>
            </div>
        </Transition>
    );
}
