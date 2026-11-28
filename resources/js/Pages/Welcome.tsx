import ApplicationLogo from '@/Components/ApplicationLogo';
import Modal from '@/Components/Modal';
import ThemeToggle from '@/Components/Navigation/ThemeToggle';
import { PageProps } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Welcome({
    auth,
}: PageProps<{ laravelVersion?: string; phpVersion?: string }>) {
    const [submittingRole, setSubmittingRole] = useState<string | null>(null);
    const [topBannerOpen, setTopBannerOpen] = useState(true);
    const [demoModalOpen, setDemoModalOpen] = useState(false);

    const handleQuickLogin = (email: string, roleName: string) => {
        setSubmittingRole(roleName);
        router.post(
            route('login'),
            {
                email,
                password: 'password123',
                remember: false,
            },
            {
                onFinish: () => {
                    setSubmittingRole(null);
                    setDemoModalOpen(false);
                },
            },
        );
    };

    return (
        <>
            <Head title="PeopleHub - Enterprise HRIS & ESS Portal Indonesia" />
            <div className="min-h-screen bg-[#FAF9F6] text-slate-900 selection:bg-[#064E3B] selection:text-white dark:bg-[#0B1310] dark:text-slate-100">
                {/* Portfolio Notification Banner */}
                {topBannerOpen && (
                    <aside
                        aria-label="Informasi Demo Portofolio"
                        className="border-b border-[#022C22] bg-[#064E3B] text-[#FAF9F6]"
                    >
                        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs sm:px-6 lg:px-8">
                            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                <span className="inline-flex items-center rounded-md bg-[#B45309] px-2 py-0.5 font-bold uppercase tracking-wide text-white">
                                    Live Demo
                                </span>
                                <span>
                                    Portal peninjauan interaktif PeopleHub.
                                    Masuk instan sebagai Super Admin, HR Admin,
                                    atau Karyawan ESS tanpa registrasi.
                                </span>
                            </div>
                            <div className="flex shrink-0 items-center gap-2 pl-3">
                                <button
                                    type="button"
                                    onClick={() => setDemoModalOpen(true)}
                                    className="inline-flex min-h-[44px] items-center font-semibold text-amber-200 underline underline-offset-4 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                >
                                    Buka Demo
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTopBannerOpen(false)}
                                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-emerald-100 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                    title="Tutup banner"
                                    aria-label="Tutup banner pemberitahuan"
                                >
                                    <svg
                                        className="h-4 w-4"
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
                        </div>
                    </aside>
                )}

                {/* Navbar */}
                <header className="sticky top-0 z-30 border-b border-[#E7E2D8] bg-white/95 backdrop-blur-sm dark:border-[#1F332B] dark:bg-[#111C18]/95">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                        <div className="flex items-center gap-3">
                            <ApplicationLogo className="h-10 w-10 shadow-sm" />
                            <div>
                                <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                    PeopleHub
                                </span>
                                <span className="ml-2 rounded border border-[#064E3B]/20 bg-[#ECFDF5] px-2 py-0.5 text-xs font-semibold text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    HRIS &amp; ESS
                                </span>
                            </div>
                        </div>

                        <nav
                            aria-label="Navigasi Halaman Utama"
                            className="hidden items-center gap-6 text-sm font-medium text-slate-700 dark:text-slate-200 md:flex"
                        >
                            <a
                                href="#pilar-modul"
                                className="transition hover:text-[#064E3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:hover:text-emerald-300"
                            >
                                Pilar Operasional
                            </a>
                            <a
                                href="#arsitektur-teknis"
                                className="transition hover:text-[#064E3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:hover:text-emerald-300"
                            >
                                Spesifikasi Teknis
                            </a>
                        </nav>

                        <div className="flex items-center gap-2 sm:gap-2.5">
                            <ThemeToggle />

                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#064E3B] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#022C22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                                >
                                    Buka Dasbor
                                </Link>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setDemoModalOpen(true)}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#022C22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500 sm:text-sm"
                                    >
                                        Coba Demo
                                    </button>
                                    <Link
                                        href={route('login')}
                                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200 dark:hover:bg-[#192822] sm:text-sm"
                                    >
                                        Masuk
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main>
                    {/* Asymmetric Hero Section */}
                    <section className="border-b border-[#E7E2D8] bg-white py-14 dark:border-[#1F332B] dark:bg-[#111C18] sm:py-20">
                        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                            <div className="lg:col-span-7">
                                <p className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-amber-300">
                                    Kepatuhan PP No. 35/2021, PMK 168/2023 &amp;
                                    UU PDP No. 27/2022
                                </p>

                                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-5xl">
                                    Sistem Informasi SDM &amp; Portal Mandiri
                                    Karyawan Terpadu
                                </h1>

                                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                                    Kelola direktori terenkripsi, bagan
                                    organisasi, persetujuan lintas modul,
                                    presensi GPS geofencing dengan swafoto
                                    opsional, shift kerja, serta penggajian PPh
                                    21 TER dan BPJS dalam satu workspace yang
                                    rapi dan cepat di desktop maupun mobile.
                                </p>

                                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                                    <button
                                        type="button"
                                        onClick={() => setDemoModalOpen(true)}
                                        className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#064E3B] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#022C22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                                    >
                                        Uji Coba Live Demo (1-Klik Masuk)
                                    </button>
                                    <a
                                        href="#pilar-modul"
                                        className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 bg-[#FAF9F6] px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-[#F4F1EA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-200"
                                    >
                                        Jelajahi Kemampuan Sistem
                                    </a>
                                </div>

                                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#E7E2D8] pt-6 text-xs font-medium text-slate-600 dark:border-[#1F332B] dark:text-slate-300">
                                    <span>
                                        Enkripsi PII AES + HMAC Blind Index
                                    </span>
                                    <span>55 Tabel Relasional PostgreSQL</span>
                                    <span>
                                        Payroll PPh 21 TER &amp; BPJS Immutable
                                    </span>
                                </div>
                            </div>

                            {/* Quick Role Launcher Panel (Real Interactive Access Card) */}
                            <div className="lg:col-span-5">
                                <div className="rounded-2xl border border-[#E7E2D8] bg-[#FAF9F6] p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#0B1310]">
                                    <div className="flex items-center justify-between border-b border-[#E7E2D8] pb-3 dark:border-[#1F332B]">
                                        <div>
                                            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                Akses Cepat Peran Pengujian
                                            </h2>
                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                Masuk langsung untuk mencoba
                                                alur kerja sesuai peran:
                                            </p>
                                        </div>
                                        <span className="rounded-md bg-[#064E3B] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                                            Instan
                                        </span>
                                    </div>

                                    <div className="mt-4 space-y-3">
                                        <button
                                            type="button"
                                            disabled={submittingRole !== null}
                                            onClick={() =>
                                                handleQuickLogin(
                                                    'admin@peoplehub.local',
                                                    'admin',
                                                )
                                            }
                                            className="flex min-h-[56px] w-full items-center justify-between rounded-xl border border-[#E7E2D8] bg-white px-4 py-3 text-left transition hover:border-[#064E3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] disabled:opacity-50 dark:border-[#1F332B] dark:bg-[#111C18]"
                                        >
                                            <div>
                                                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                    Super Administrator (CEO)
                                                </p>
                                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                                    Matriks Peran RBAC, Audit
                                                    Log &amp; Master Cabang
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-xs font-bold text-[#064E3B] dark:text-emerald-300">
                                                {submittingRole === 'admin'
                                                    ? 'Memproses...'
                                                    : 'Masuk ->'}
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={submittingRole !== null}
                                            onClick={() =>
                                                handleQuickLogin(
                                                    'dewi.lestari@peoplehub.local',
                                                    'hr',
                                                )
                                            }
                                            className="flex min-h-[56px] w-full items-center justify-between rounded-xl border border-[#E7E2D8] bg-white px-4 py-3 text-left transition hover:border-[#064E3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] disabled:opacity-50 dark:border-[#1F332B] dark:bg-[#111C18]"
                                        >
                                            <div>
                                                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                    HR Administrator (HC
                                                    Manager)
                                                </p>
                                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                                    Pusat Persetujuan, Payroll
                                                    PPh 21 &amp; Org Chart
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-xs font-bold text-[#064E3B] dark:text-emerald-300">
                                                {submittingRole === 'hr'
                                                    ? 'Memproses...'
                                                    : 'Masuk ->'}
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            disabled={submittingRole !== null}
                                            onClick={() =>
                                                handleQuickLogin(
                                                    'ahmad.pratama@peoplehub.local',
                                                    'employee',
                                                )
                                            }
                                            className="flex min-h-[56px] w-full items-center justify-between rounded-xl border border-[#E7E2D8] bg-white px-4 py-3 text-left transition hover:border-[#B45309] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] disabled:opacity-50 dark:border-[#1F332B] dark:bg-[#111C18]"
                                        >
                                            <div>
                                                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                    Karyawan Portal Mandiri
                                                    (ESS)
                                                </p>
                                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                                    Presensi GPS + Swafoto,
                                                    Cuti, Slip Gaji &amp; SPPD
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-xs font-bold text-[#B45309] dark:text-amber-300">
                                                {submittingRole === 'employee'
                                                    ? 'Memproses...'
                                                    : 'Masuk ->'}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Varied Rhythm Functional Pillars */}
                    <section id="pilar-modul" className="py-16 sm:py-20">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="max-w-2xl">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#B45309] dark:text-amber-300">
                                    Arsitektur Modul Terpadu
                                </span>
                                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
                                    Dirancang untuk Operasional HR Indonesia
                                    dari Hulu ke Hilir
                                </h2>
                                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
                                    Setiap alur kerja saling terhubung tanpa
                                    duplikasi rekap manual, dilengkapi otorisasi
                                    ketat berbasis peran di server.
                                </p>
                            </div>

                            {/* Flagship Highlight Row */}
                            <div className="mt-10 rounded-2xl border border-[#064E3B]/20 bg-[#064E3B] p-7 text-white sm:p-9">
                                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                                    <div className="lg:col-span-5">
                                        <span className="rounded bg-[#B45309] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                                            Mesin Inti Penggajian &amp; Pajak
                                        </span>
                                        <h3 className="mt-3 text-2xl font-bold text-white">
                                            Payroll Otomatis PPh 21 TER &amp;
                                            BPJS Statuter
                                        </h3>
                                        <p className="mt-2 text-sm text-emerald-100">
                                            Menghitung otomatis gaji pokok,
                                            lembur Kepmenakertrans 102/2004,
                                            iuran JKK/JKM/JHT/JP/Kesehatan
                                            sesuai plafon resmi, serta tarif
                                            efektif rata-rata Kategori A/B/C
                                            dengan status periode terkunci agar
                                            slip gaji tidak dapat diubah
                                            sepihak.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                                        <div className="rounded-xl border border-emerald-800 bg-[#022C22]/70 p-4">
                                            <p className="text-sm font-bold text-white">
                                                Presensi Haversine + Swafoto
                                                Opsional
                                            </p>
                                            <p className="mt-1 text-xs text-emerald-100">
                                                Validasi radius geofence cabang
                                                di server, toleransi shift,
                                                serta unggah/kamera swafoto
                                                opsional yang disimpan privat.
                                            </p>
                                        </div>
                                        <div className="rounded-xl border border-emerald-800 bg-[#022C22]/70 p-4">
                                            <p className="text-sm font-bold text-white">
                                                Kotak Persetujuan Lintas 10
                                                Modul
                                            </p>
                                            <p className="mt-1 text-xs text-emerald-100">
                                                Cuti, lembur, koreksi, klaim
                                                biaya, SPPD, tukar shift,
                                                pelatihan, surat kerja, dan ubah
                                                data dalam 1 antrean manajer/HR.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Three Supporting Columns */}
                            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                        Struktur Organisasi &amp; Kepatuhan
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                                        Bagan organisasi interaktif dengan
                                        pencarian &quot;Temukan Saya&quot;,
                                        pengelolaan cabang/divisi/jabatan, serta
                                        pemantauan masa habis kontrak PKWT
                                        sesuai PP No. 35/2021.
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                        Privasi Data &amp; Tata Kelola GCG
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                                        Enkripsi NIK/NPWP/rekening dengan HMAC
                                        blind index, masking PII pada API, audit
                                        trail immutable, rate limiting sensitif,
                                        HTTP security headers, serta WBS anonim.
                                    </p>
                                </div>
                                <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                        Talenta, Aset &amp; Pengembangan
                                    </h3>
                                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                                        Rekrutmen ATS dengan konversi kandidat
                                        ke karyawan, evaluasi KPI berbobot,
                                        pelacakan pelatihan &amp; sertifikat,
                                        inventaris aset kantor, survei eNPS, dan
                                        exit interview.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Real Technical Metrics Section */}
                    <section
                        id="arsitektur-teknis"
                        className="border-t border-[#E7E2D8] bg-white py-16 dark:border-[#1F332B] dark:bg-[#111C18]"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="text-center">
                                <span className="text-xs font-bold uppercase tracking-wider text-[#064E3B] dark:text-emerald-300">
                                    Fakta Rekayasa Sistem
                                </span>
                                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
                                    Arsitektur Teruji &amp; Siap Produksi
                                </h2>
                            </div>

                            <div
                                id="metrik-sistem"
                                className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4"
                            >
                                <div className="rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-5 text-center dark:border-[#1F332B] dark:bg-[#0B1310]">
                                    <div className="text-3xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                                        34
                                    </div>
                                    <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        Modul Aktif Terhubung
                                    </div>
                                    <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                        Core HR, Org, Approval, Security
                                    </div>
                                </div>
                                <div className="rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-5 text-center dark:border-[#1F332B] dark:bg-[#0B1310]">
                                    <div className="text-3xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                                        340+
                                    </div>
                                    <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        Automated Pest Tests
                                    </div>
                                    <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                        Unit &amp; Feature Suite Terverifikasi
                                    </div>
                                </div>
                                <div className="rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-5 text-center dark:border-[#1F332B] dark:bg-[#0B1310]">
                                    <div className="text-3xl font-extrabold text-[#064E3B] dark:text-emerald-300">
                                        55
                                    </div>
                                    <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        Tabel PostgreSQL
                                    </div>
                                    <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                        Skema relasional ternormalisasi
                                    </div>
                                </div>
                                <div className="rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-5 text-center dark:border-[#1F332B] dark:bg-[#0B1310]">
                                    <div className="text-3xl font-extrabold text-[#B45309] dark:text-amber-300">
                                        WCAG AA
                                    </div>
                                    <div className="mt-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        Kontras &amp; Keyboard Ready
                                    </div>
                                    <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                                        Mobile Bottom Nav + Ctrl+K
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                {[
                                    'Laravel 11 (PHP 8.3)',
                                    'Inertia.js 2.0 (React 18)',
                                    'TypeScript Strict',
                                    'PostgreSQL 16',
                                    'Tailwind CSS',
                                    'Pest PHP',
                                    'Spatie Laravel Permission',
                                ].map((tech) => (
                                    <span
                                        key={tech}
                                        className="rounded-lg border border-[#E7E2D8] bg-[#FAF9F6] px-3 py-1.5 dark:border-[#1F332B] dark:bg-[#0B1310]"
                                    >
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-[#E7E2D8] bg-[#FAF9F6] py-8 text-xs text-slate-600 dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-300">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
                        <div className="flex items-center gap-2">
                            <ApplicationLogo className="h-6 w-6" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                                PeopleHub
                            </span>
                            <span>
                                &copy; 2026 PT PeopleHub Digital Indonesia.
                            </span>
                        </div>
                        <div>
                            Sistem Informasi SDM &amp; Employee Self-Service
                            Indonesia
                        </div>
                    </div>
                </footer>

                {/* Interactive Demo Modal */}
                <Modal
                    show={demoModalOpen}
                    onClose={() => setDemoModalOpen(false)}
                    maxWidth="2xl"
                >
                    <div className="p-6">
                        <div className="flex items-start justify-between border-b border-[#E7E2D8] pb-4 dark:border-[#1F332B]">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                                    Pilih Peran Demo Pengujian
                                </h3>
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                    Klik salah satu peran di bawah ini untuk
                                    masuk ke workspace PeopleHub:
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDemoModalOpen(false)}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 transition hover:bg-[#FAF9F6] hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:text-slate-300 dark:hover:bg-[#192822]"
                                aria-label="Tutup modal"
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
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>

                        <div className="mt-5 space-y-3.5">
                            {[
                                {
                                    badge: 'Super Administrator',
                                    person: 'Budi Santoso (CEO)',
                                    email: 'admin@peoplehub.local',
                                    roleKey: 'admin',
                                    desc: 'Akses penuh Matriks Peran RBAC, Audit Log keamanan, Master Cabang/Divisi, serta analitik eksekutif.',
                                    btnLabel: 'Masuk sebagai Super Admin',
                                },
                                {
                                    badge: 'HR Administrator',
                                    person: 'Dewi Lestari (HC Manager)',
                                    email: 'dewi.lestari@peoplehub.local',
                                    roleKey: 'hr',
                                    desc: 'Pusat Persetujuan 10 modul, proses payroll PPh 21 TER, bagan organisasi, rekrutmen ATS, dan kontrak PKWT.',
                                    btnLabel: 'Masuk sebagai HR Admin',
                                },
                                {
                                    badge: 'Karyawan (ESS)',
                                    person: 'Ahmad Pratama (Tech Lead)',
                                    email: 'ahmad.pratama@peoplehub.local',
                                    roleKey: 'employee',
                                    desc: 'Presensi GPS + swafoto opsional, pengajuan cuti, klaim biaya, slip gaji mandiri, dan manajemen sesi profil.',
                                    btnLabel: 'Masuk sebagai Karyawan ESS',
                                },
                            ].map((card) => (
                                <div
                                    key={card.roleKey}
                                    className="rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-4 dark:border-[#1F332B] dark:bg-[#0B1310]"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-xs font-bold text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300">
                                                {card.badge}
                                            </span>
                                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                {card.person}
                                            </span>
                                        </div>
                                        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                                            {card.email}
                                        </span>
                                    </div>
                                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                                        {card.desc}
                                    </p>
                                    <div className="mt-3 flex justify-end">
                                        <button
                                            type="button"
                                            disabled={submittingRole !== null}
                                            onClick={() =>
                                                handleQuickLogin(
                                                    card.email,
                                                    card.roleKey,
                                                )
                                            }
                                            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#064E3B] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#022C22] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] focus-visible:ring-offset-2 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                                        >
                                            {submittingRole === card.roleKey
                                                ? 'Memproses Masuk...'
                                                : card.btnLabel}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-[#E7E2D8] pt-4 dark:border-[#1F332B]">
                            <span className="text-[11px] text-slate-600 dark:text-slate-300">
                                Password demo bawaan:{' '}
                                <code className="font-bold text-slate-900 dark:text-slate-100">
                                    password123
                                </code>
                            </span>
                            <button
                                type="button"
                                onClick={() => setDemoModalOpen(false)}
                                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </Modal>
            </div>
        </>
    );
}
