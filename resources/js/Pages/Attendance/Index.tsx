import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import {
    AttendanceIndexProps,
    AttendanceRecord,
    TeamAttendanceRecord,
} from '@/types/attendance';
import { Head, Link, router } from '@inertiajs/react';
import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';

function calculateDistanceMeters(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
): number {
    const R = 6371000;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}

export default function AttendanceIndex({
    employee,
    todayAttendance,
    shift,
    monthlyStats,
    recentAttendances,
    todayTeamAttendances,
    isHrAdmin,
    todayDate,
    flash,
}: PageProps<AttendanceIndexProps>) {
    const [currentTime, setCurrentTime] = useState<string>('');
    const [coords, setCoords] = useState<{
        lat: number;
        lng: number;
        accuracy: number;
    } | null>(null);
    const [geoError, setGeoError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [isLocating, setIsLocating] = useState<boolean>(true);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [activeTab, setActiveTab] = useState<
        'my_attendance' | 'team_attendance'
    >('my_attendance');
    const [teamSearch, setTeamSearch] = useState<string>('');

    // Optional Selfie State
    const [selfieFile, setSelfieFile] = useState<File | null>(null);
    const [selfiePreviewUrl, setSelfiePreviewUrl] = useState<string | null>(
        null,
    );
    const [cameraActive, setCameraActive] = useState<boolean>(false);
    const [cameraMessage, setCameraMessage] = useState<string | null>(null);
    const [photoModalUrl, setPhotoModalUrl] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        setCameraActive(false);
    };

    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((t) => t.stop());
            }
            if (selfiePreviewUrl) {
                URL.revokeObjectURL(selfiePreviewUrl);
            }
        };
    }, [selfiePreviewUrl]);

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setCurrentTime(
                now.toLocaleTimeString('id-ID', {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false,
                }),
            );
        };
        updateClock();
        const interval = setInterval(updateClock, 1000);
        return () => clearInterval(interval);
    }, []);

    const requestLocation = () => {
        setIsLocating(true);
        setGeoError(null);

        if (!navigator.geolocation) {
            setGeoError('Peramban web Anda tidak mendukung Geolocation API.');
            setIsLocating(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setCoords({
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude,
                    accuracy: Math.round(pos.coords.accuracy),
                });
                setIsLocating(false);
            },
            (err) => {
                let msg = 'Gagal mendeteksi lokasi koordinat.';
                if (err.code === err.PERMISSION_DENIED) {
                    msg =
                        'Akses lokasi ditolak. Aktifkan izin GPS pada peramban Anda untuk melakukan presensi.';
                } else if (err.code === err.POSITION_UNAVAILABLE) {
                    msg = 'Informasi lokasi GPS perangkat tidak tersedia.';
                } else if (err.code === err.TIMEOUT) {
                    msg =
                        'Permintaan lokasi GPS melebihi batas waktu. Coba segarkan lokasi lagi.';
                }
                setGeoError(msg);
                setIsLocating(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 5000,
            },
        );
    };

    useEffect(() => {
        requestLocation();
    }, []);

    const startCamera = async () => {
        setCameraMessage(null);
        if (!navigator.mediaDevices?.getUserMedia) {
            setCameraMessage(
                'Kamera langsung tidak tersedia pada perangkat atau koneksi ini. Anda dapat mengunggah foto opsional atau langsung presensi menggunakan GPS.',
            );
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user' },
            });
            streamRef.current = stream;
            setCameraActive(true);
            setTimeout(() => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            }, 50);
        } catch {
            setCameraMessage(
                'Izin kamera ditolak atau kamera tidak terdeteksi. Presensi GPS tetap dapat dilanjutkan tanpa swafoto.',
            );
        }
    };

    const capturePhoto = () => {
        const video = videoRef.current;
        if (!video) return;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
            (blob) => {
                if (!blob) return;
                const file = new File([blob], `selfie-${Date.now()}.jpg`, {
                    type: 'image/jpeg',
                });
                if (selfiePreviewUrl) {
                    URL.revokeObjectURL(selfiePreviewUrl);
                }
                setSelfieFile(file);
                setSelfiePreviewUrl(URL.createObjectURL(file));
                stopCamera();
            },
            'image/jpeg',
            0.85,
        );
    };

    const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (selfiePreviewUrl) {
            URL.revokeObjectURL(selfiePreviewUrl);
        }
        setSelfieFile(file);
        setSelfiePreviewUrl(URL.createObjectURL(file));
        stopCamera();
    };

    const clearSelfie = () => {
        if (selfiePreviewUrl) {
            URL.revokeObjectURL(selfiePreviewUrl);
        }
        setSelfieFile(null);
        setSelfiePreviewUrl(null);
    };

    const branch = employee?.branch;
    const distanceMeters = useMemo(() => {
        if (!coords || !branch) return null;
        return calculateDistanceMeters(
            coords.lat,
            coords.lng,
            branch.latitude,
            branch.longitude,
        );
    }, [coords, branch]);

    const isInsideGeofence = useMemo(() => {
        if (distanceMeters === null || !branch) return false;
        return distanceMeters <= branch.geofence_radius_m;
    }, [distanceMeters, branch]);

    const submitPunch = (
        routeName: 'attendance.clock-in' | 'attendance.clock-out',
    ) => {
        if (!coords) {
            setActionError(
                'Lokasi GPS belum terdeteksi. Klik tombol Segarkan Lokasi GPS terlebih dahulu.',
            );
            return;
        }

        setActionError(null);
        setIsSubmitting(true);

        const payload: {
            latitude: number;
            longitude: number;
            photo?: File;
        } = {
            latitude: coords.lat,
            longitude: coords.lng,
        };
        if (selfieFile) {
            payload.photo = selfieFile;
        }

        router.post(route(routeName), payload, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                clearSelfie();
            },
            onError: (errors) => {
                const firstErr = Object.values(errors)[0];
                setActionError(
                    typeof firstErr === 'string'
                        ? firstErr
                        : 'Presensi gagal diproses. Periksa posisi GPS atau ukuran foto Anda.',
                );
            },
            onFinish: () => setIsSubmitting(false),
        });
    };

    const filteredTeamAttendances = useMemo(() => {
        if (!teamSearch.trim()) return todayTeamAttendances;
        const q = teamSearch.toLowerCase();
        return todayTeamAttendances.filter(
            (t) =>
                t.employee_name.toLowerCase().includes(q) ||
                t.employee_number.toLowerCase().includes(q) ||
                t.department.toLowerCase().includes(q),
        );
    }, [todayTeamAttendances, teamSearch]);

    const hasClockedIn = Boolean(todayAttendance?.clock_in_at);
    const hasClockedOut = Boolean(todayAttendance?.clock_out_at);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold leading-tight text-slate-900 dark:text-slate-100">
                            Presensi Kehadiran GPS &amp; Swafoto
                        </h1>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Pencatatan waktu kerja, validasi radius geofencing
                            kantor, dan verifikasi swafoto opsional.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={route('attendance.roster.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#064E3B]/20 bg-[#ECFDF5] px-3.5 py-2 text-xs font-semibold text-[#064E3B] shadow-sm transition hover:bg-[#D1FAE5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                        >
                            Roster Shift
                        </Link>
                        <Link
                            href={route('attendance.corrections.index')}
                            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200"
                        >
                            Koreksi Absensi
                        </Link>
                        <div className="text-right">
                            <div className="text-xs font-medium uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                {todayDate}
                            </div>
                            <div className="text-xl font-bold text-[#064E3B] dark:text-emerald-300">
                                {currentTime || '00:00:00'}
                            </div>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Presensi Kehadiran" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {flash?.success && (
                        <div
                            role="status"
                            className="rounded-xl border border-[#064E3B]/20 bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                        >
                            {flash.success}
                        </div>
                    )}

                    {actionError && (
                        <div
                            role="alert"
                            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
                        >
                            {actionError}
                        </div>
                    )}

                    {/* Geofence + Optional Selfie + Shift Info */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <div className="rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18] lg:col-span-2">
                            <div className="mb-5 flex flex-col gap-3 border-b border-[#E7E2D8] pb-4 dark:border-[#1F332B] sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                        Lokasi &amp; Verifikasi Presensi
                                    </h2>
                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                        {branch
                                            ? `Cabang Terdaftar: ${branch.name} (Maksimal radius ${branch.geofence_radius_m}m)`
                                            : 'Cabang belum ditetapkan'}
                                    </p>
                                </div>

                                <SecondaryButton
                                    type="button"
                                    onClick={requestLocation}
                                    disabled={isLocating}
                                >
                                    {isLocating
                                        ? 'Mendeteksi GPS...'
                                        : 'Segarkan Lokasi GPS'}
                                </SecondaryButton>
                            </div>

                            {/* GPS Status */}
                            <div className="mb-6">
                                {geoError ? (
                                    <div
                                        role="alert"
                                        className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
                                    >
                                        <p className="font-semibold">
                                            Izin Lokasi Diperlukan
                                        </p>
                                        <p className="mt-1 text-xs">
                                            {geoError}
                                        </p>
                                    </div>
                                ) : coords && branch ? (
                                    <div
                                        className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
                                            isInsideGeofence
                                                ? 'border-[#064E3B]/20 bg-[#ECFDF5] text-[#064E3B] dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                                                : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-200'
                                        }`}
                                    >
                                        <div>
                                            <p className="text-sm font-bold">
                                                {isInsideGeofence
                                                    ? 'Anda berada di dalam radius kantor'
                                                    : 'Anda berada di luar radius kantor'}
                                            </p>
                                            <p className="mt-0.5 text-xs">
                                                Jarak ke kantor:{' '}
                                                <strong>
                                                    {distanceMeters} meter
                                                </strong>{' '}
                                                (Batas{' '}
                                                {branch.geofence_radius_m}m)
                                            </p>
                                            <p className="mt-0.5 text-[11px] opacity-85">
                                                Akurasi GPS: +/-{' '}
                                                {coords.accuracy}m | Koordinat:{' '}
                                                {coords.lat.toFixed(5)},{' '}
                                                {coords.lng.toFixed(5)}
                                            </p>
                                        </div>
                                        <span
                                            className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-bold text-white ${
                                                isInsideGeofence
                                                    ? 'bg-[#064E3B]'
                                                    : 'bg-rose-700'
                                            }`}
                                        >
                                            {isInsideGeofence
                                                ? 'Radius Valid'
                                                : 'Di Luar Batas'}
                                        </span>
                                    </div>
                                ) : (
                                    <div className="rounded-xl bg-[#FAF9F6] p-4 text-xs text-slate-600 dark:bg-[#0B1310] dark:text-slate-300">
                                        Mendeteksi koordinat satelit GPS
                                        perangkat Anda...
                                    </div>
                                )}
                            </div>

                            {/* Optional Selfie Capture / Upload */}
                            <div className="mb-6 rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-4 dark:border-[#1F332B] dark:bg-[#0B1310]">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                                            Verifikasi Swafoto (Opsional)
                                        </p>
                                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                                            Lampirkan swafoto kamera atau unggah
                                            gambar untuk badge GPS + Swafoto.
                                            Presensi GPS tetap dapat dilakukan
                                            tanpa kamera.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {!cameraActive && (
                                            <SecondaryButton
                                                type="button"
                                                onClick={startCamera}
                                            >
                                                Buka Kamera
                                            </SecondaryButton>
                                        )}
                                        <label className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-[#FAF9F6] dark:border-[#1F332B] dark:bg-[#111C18] dark:text-slate-200">
                                            <span>Unggah Foto</span>
                                            <input
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                capture="user"
                                                onChange={handleFileSelect}
                                                className="sr-only"
                                            />
                                        </label>
                                    </div>
                                </div>

                                {cameraMessage && (
                                    <p className="mt-3 text-xs font-medium text-[#92400E] dark:text-amber-300">
                                        {cameraMessage}
                                    </p>
                                )}

                                {cameraActive && (
                                    <div className="mt-4 space-y-3">
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="max-h-64 w-full rounded-xl border border-[#E7E2D8] bg-black object-cover"
                                        />
                                        <div className="flex gap-2">
                                            <PrimaryButton
                                                type="button"
                                                onClick={capturePhoto}
                                            >
                                                Ambil Foto Sekarang
                                            </PrimaryButton>
                                            <SecondaryButton
                                                type="button"
                                                onClick={stopCamera}
                                            >
                                                Tutup Kamera
                                            </SecondaryButton>
                                        </div>
                                    </div>
                                )}

                                {selfiePreviewUrl && (
                                    <div className="mt-4 flex flex-wrap items-center gap-4">
                                        <img
                                            src={selfiePreviewUrl}
                                            alt="Pratinjau swafoto presensi"
                                            className="h-20 w-20 rounded-xl border border-[#E7E2D8] object-cover"
                                        />
                                        <div className="space-y-1">
                                            <p className="text-xs font-semibold text-[#064E3B] dark:text-emerald-300">
                                                Swafoto siap dilampirkan (
                                                {selfieFile?.name})
                                            </p>
                                            <button
                                                type="button"
                                                onClick={clearSelfie}
                                                className="min-h-[36px] text-xs font-semibold text-rose-700 underline dark:text-rose-300"
                                            >
                                                Hapus Swafoto
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Clock In / Clock Out Buttons */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="flex flex-col justify-between rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-5 dark:border-[#1F332B] dark:bg-[#0B1310]">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                                Presensi Masuk
                                            </span>
                                            {todayAttendance?.has_clock_in_photo &&
                                                todayAttendance.clock_in_photo_url && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setPhotoModalUrl(
                                                                todayAttendance.clock_in_photo_url ??
                                                                    null,
                                                            )
                                                        }
                                                        className="text-xs font-semibold text-[#064E3B] underline dark:text-emerald-300"
                                                    >
                                                        Lihat Swafoto
                                                    </button>
                                                )}
                                        </div>
                                        <p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                                            {hasClockedIn
                                                ? `Tercatat: ${todayAttendance?.clock_in_time_short} WIB`
                                                : 'Belum Clock In'}
                                        </p>
                                        {hasClockedIn && (
                                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                                {todayAttendance?.status ===
                                                'late'
                                                    ? `Terlambat (${todayAttendance.late_minutes} menit)`
                                                    : 'Tepat Waktu'}{' '}
                                                | Jarak{' '}
                                                {todayAttendance?.clock_in_distance_m ??
                                                    0}
                                                m |{' '}
                                                {todayAttendance?.has_clock_in_photo
                                                    ? 'GPS + Swafoto'
                                                    : 'GPS Saja'}
                                            </p>
                                        )}
                                    </div>

                                    <PrimaryButton
                                        type="button"
                                        onClick={() =>
                                            submitPunch('attendance.clock-in')
                                        }
                                        disabled={
                                            hasClockedIn ||
                                            isSubmitting ||
                                            !coords
                                        }
                                        className="mt-4 w-full"
                                    >
                                        {hasClockedIn
                                            ? 'Sudah Clock In Hari Ini'
                                            : 'Clock In Sekarang'}
                                    </PrimaryButton>
                                </div>

                                <div className="flex flex-col justify-between rounded-xl border border-[#E7E2D8] bg-[#FAF9F6] p-5 dark:border-[#1F332B] dark:bg-[#0B1310]">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                                Presensi Pulang
                                            </span>
                                            {todayAttendance?.has_clock_out_photo &&
                                                todayAttendance.clock_out_photo_url && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setPhotoModalUrl(
                                                                todayAttendance.clock_out_photo_url ??
                                                                    null,
                                                            )
                                                        }
                                                        className="text-xs font-semibold text-[#064E3B] underline dark:text-emerald-300"
                                                    >
                                                        Lihat Swafoto
                                                    </button>
                                                )}
                                        </div>
                                        <p className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                                            {hasClockedOut
                                                ? `Tercatat: ${todayAttendance?.clock_out_time_short} WIB`
                                                : 'Belum Clock Out'}
                                        </p>
                                        {hasClockedOut && (
                                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                                Durasi kerja:{' '}
                                                {Math.floor(
                                                    (todayAttendance?.work_minutes ??
                                                        0) / 60,
                                                )}{' '}
                                                jam{' '}
                                                {(todayAttendance?.work_minutes ??
                                                    0) % 60}{' '}
                                                menit
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            submitPunch('attendance.clock-out')
                                        }
                                        disabled={
                                            !hasClockedIn ||
                                            hasClockedOut ||
                                            isSubmitting ||
                                            !coords
                                        }
                                        className={`mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309] ${
                                            !hasClockedIn || hasClockedOut
                                                ? 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                                                : 'bg-[#B45309] text-white shadow-sm hover:bg-[#92400E]'
                                        }`}
                                    >
                                        {hasClockedOut
                                            ? 'Sudah Clock Out Hari Ini'
                                            : !hasClockedIn
                                              ? 'Harap Clock In Dahulu'
                                              : 'Clock Out Sekarang'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Shift Policy Card */}
                        <div className="space-y-5 rounded-2xl border border-[#E7E2D8] bg-white p-6 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                                    Jadwal Shift Kerja
                                </h2>
                                <p className="text-xs text-slate-600 dark:text-slate-300">
                                    Kebijakan jam kerja operasional hari ini.
                                </p>
                            </div>

                            {shift ? (
                                <div className="space-y-4">
                                    <div className="rounded-xl border border-[#064E3B]/20 bg-[#ECFDF5] p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
                                        <p className="text-xs font-bold text-[#064E3B] dark:text-emerald-300">
                                            {shift.name} ({shift.code})
                                        </p>
                                        <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                                            {shift.start_time} -{' '}
                                            {shift.end_time}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                                            Waktu Istirahat:{' '}
                                            {shift.break_minutes} menit
                                        </p>
                                    </div>

                                    <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                                        <div className="flex justify-between border-b border-[#E7E2D8] py-1.5 dark:border-[#1F332B]">
                                            <span>
                                                Toleransi Keterlambatan:
                                            </span>
                                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                                {shift.late_tolerance_min} menit
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-b border-[#E7E2D8] py-1.5 dark:border-[#1F332B]">
                                            <span>
                                                Radius Geofencing Cabang:
                                            </span>
                                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                                                {branch?.geofence_radius_m ??
                                                    100}{' '}
                                                meter
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-xl bg-[#FAF9F6] p-4 text-xs text-slate-600 dark:bg-[#0B1310] dark:text-slate-300">
                                    Belum ada shift kerja aktif yang ditugaskan
                                    ke profil Anda.
                                </div>
                            )}

                            <div className="rounded-xl border border-amber-200 bg-[#FFFBEB] p-3 text-xs leading-relaxed text-[#92400E] dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
                                <strong>Privasi &amp; Keamanan:</strong>{' '}
                                Koordinat GPS diverifikasi di server menggunakan
                                rumus Haversine, dan swafoto opsional disimpan
                                secara privat.
                            </div>
                        </div>
                    </div>

                    {/* Monthly Summary Stats */}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {[
                            {
                                label: 'Hari Hadir (Bulan Ini)',
                                val: `${monthlyStats.present_days} hari`,
                                tone: 'text-[#064E3B] dark:text-emerald-300',
                            },
                            {
                                label: 'Keterlambatan',
                                val: `${monthlyStats.late_days} kali`,
                                tone: 'text-[#B45309] dark:text-amber-300',
                            },
                            {
                                label: 'Pulang Cepat',
                                val: `${monthlyStats.early_leave_days} kali`,
                                tone: 'text-rose-700 dark:text-rose-300',
                            },
                            {
                                label: 'Total Jam Kerja',
                                val: `${monthlyStats.total_work_hours} jam`,
                                tone: 'text-slate-900 dark:text-slate-100',
                            },
                        ].map((s) => (
                            <div
                                key={s.label}
                                className="rounded-2xl border border-[#E7E2D8] bg-white p-4 shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]"
                            >
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                    {s.label}
                                </p>
                                <p
                                    className={`mt-2 text-2xl font-bold ${s.tone}`}
                                >
                                    {s.val}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* History & Team Attendance (Mobile Cards + Desktop Table) */}
                    <div className="overflow-hidden rounded-2xl border border-[#E7E2D8] bg-white shadow-sm dark:border-[#1F332B] dark:bg-[#111C18]">
                        <div className="flex flex-col gap-4 border-b border-[#E7E2D8] px-6 pt-4 dark:border-[#1F332B] sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex space-x-6">
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveTab('my_attendance')
                                    }
                                    className={`min-h-[44px] border-b-2 pb-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                        activeTab === 'my_attendance'
                                            ? 'border-[#064E3B] text-[#064E3B] dark:border-emerald-400 dark:text-emerald-300'
                                            : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300'
                                    }`}
                                >
                                    Riwayat Presensi Saya (30 Hari)
                                </button>

                                {isHrAdmin && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setActiveTab('team_attendance')
                                        }
                                        className={`min-h-[44px] border-b-2 pb-3 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] ${
                                            activeTab === 'team_attendance'
                                                ? 'border-[#064E3B] text-[#064E3B] dark:border-emerald-400 dark:text-emerald-300'
                                                : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-300'
                                        }`}
                                    >
                                        Kehadiran Tim Hari Ini (
                                        {todayTeamAttendances.length})
                                    </button>
                                )}
                            </div>

                            {activeTab === 'team_attendance' && isHrAdmin && (
                                <div className="w-full pb-3 sm:w-64">
                                    <input
                                        type="search"
                                        value={teamSearch}
                                        onChange={(e) =>
                                            setTeamSearch(e.target.value)
                                        }
                                        placeholder="Cari nama / NIK / divisi..."
                                        className="min-h-[40px] w-full rounded-xl border-slate-300 bg-[#FAF9F6] text-xs focus:border-[#064E3B] focus:ring-[#064E3B] dark:border-slate-700 dark:bg-[#0B1310] dark:text-slate-200"
                                    />
                                </div>
                            )}
                        </div>

                        {activeTab === 'my_attendance' && (
                            <>
                                <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B] md:hidden">
                                    {recentAttendances.length === 0 ? (
                                        <p className="px-4 py-8 text-center text-xs text-slate-600 dark:text-slate-300">
                                            Belum ada riwayat presensi tercatat.
                                        </p>
                                    ) : (
                                        recentAttendances.map(
                                            (rec: AttendanceRecord) => (
                                                <div
                                                    key={rec.id}
                                                    className="space-y-2 p-4"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                                {
                                                                    rec.formatted_date
                                                                }{' '}
                                                                ({rec.day_name})
                                                            </p>
                                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                                Masuk:{' '}
                                                                {rec.clock_in_at ??
                                                                    '-'}{' '}
                                                                | Pulang:{' '}
                                                                {rec.clock_out_at ??
                                                                    '-'}
                                                            </p>
                                                        </div>
                                                        <span className="rounded bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#064E3B] dark:bg-emerald-950 dark:text-emerald-300">
                                                            {rec.status_label}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                                                        <span>
                                                            {rec.has_clock_in_photo
                                                                ? 'GPS + Swafoto'
                                                                : 'GPS Saja'}
                                                        </span>
                                                        {rec.clock_in_photo_url && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setPhotoModalUrl(
                                                                        rec.clock_in_photo_url ??
                                                                            null,
                                                                    )
                                                                }
                                                                className="min-h-[36px] font-semibold text-[#064E3B] underline dark:text-emerald-300"
                                                            >
                                                                Lihat Swafoto
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            ),
                                        )
                                    )}
                                </div>

                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-[#E7E2D8] bg-[#FAF9F6] font-semibold uppercase tracking-wider text-slate-600 dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-300">
                                            <tr>
                                                <th className="px-6 py-3.5">
                                                    Tanggal
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Shift
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Masuk (Clock In)
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Pulang (Clock Out)
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Verifikasi
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B]">
                                            {recentAttendances.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className="px-6 py-8 text-center text-slate-600 dark:text-slate-300"
                                                    >
                                                        Belum ada data riwayat
                                                        presensi yang tercatat.
                                                    </td>
                                                </tr>
                                            ) : (
                                                recentAttendances.map(
                                                    (rec: AttendanceRecord) => (
                                                        <tr
                                                            key={rec.id}
                                                            className="transition hover:bg-[#FAF9F6] dark:hover:bg-[#192822]"
                                                        >
                                                            <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                                                                <div>
                                                                    {
                                                                        rec.formatted_date
                                                                    }
                                                                </div>
                                                                <div className="text-[11px] font-normal text-slate-600 dark:text-slate-300">
                                                                    {
                                                                        rec.day_name
                                                                    }
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                                                                {rec.shift_name}
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-800 dark:text-slate-200">
                                                                {rec.clock_in_at
                                                                    ? `${rec.clock_in_at} WIB (${rec.clock_in_distance_m ?? 0}m)`
                                                                    : '-'}
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-800 dark:text-slate-200">
                                                                {rec.clock_out_at
                                                                    ? `${rec.clock_out_at} WIB (${rec.clock_out_distance_m ?? 0}m)`
                                                                    : '-'}
                                                            </td>
                                                            <td className="px-6 py-3.5">
                                                                {rec.has_clock_in_photo &&
                                                                rec.clock_in_photo_url ? (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setPhotoModalUrl(
                                                                                rec.clock_in_photo_url ??
                                                                                    null,
                                                                            )
                                                                        }
                                                                        className="font-semibold text-[#064E3B] underline dark:text-emerald-300"
                                                                    >
                                                                        GPS +
                                                                        Swafoto
                                                                    </button>
                                                                ) : (
                                                                    <span className="text-slate-600 dark:text-slate-300">
                                                                        GPS Saja
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3.5">
                                                                <span
                                                                    className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ${
                                                                        rec.status ===
                                                                        'present'
                                                                            ? 'bg-[#ECFDF5] text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                            : rec.status ===
                                                                                'late'
                                                                              ? 'bg-[#FFFBEB] text-[#92400E] dark:bg-amber-950/60 dark:text-amber-300'
                                                                              : 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                                                                    }`}
                                                                >
                                                                    {
                                                                        rec.status_label
                                                                    }
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}

                        {activeTab === 'team_attendance' && isHrAdmin && (
                            <>
                                <div className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B] md:hidden">
                                    {filteredTeamAttendances.length === 0 ? (
                                        <p className="px-4 py-8 text-center text-xs text-slate-600 dark:text-slate-300">
                                            Tidak ada data presensi tim yang
                                            cocok dengan filter.
                                        </p>
                                    ) : (
                                        filteredTeamAttendances.map(
                                            (team: TeamAttendanceRecord) => (
                                                <div
                                                    key={team.id}
                                                    className="space-y-1.5 p-4"
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div>
                                                            <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                                {
                                                                    team.employee_name
                                                                }
                                                            </p>
                                                            <p className="text-xs text-slate-600 dark:text-slate-300">
                                                                {
                                                                    team.department
                                                                }{' '}
                                                                |{' '}
                                                                {team.position}
                                                            </p>
                                                        </div>
                                                        <span className="rounded bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#064E3B]">
                                                            {team.status ===
                                                            'present'
                                                                ? 'Tepat Waktu'
                                                                : team.status ===
                                                                    'late'
                                                                  ? `Terlambat (${team.late_minutes}m)`
                                                                  : team.status}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                                        Masuk:{' '}
                                                        {team.clock_in_at ??
                                                            '-'}{' '}
                                                        | Pulang:{' '}
                                                        {team.clock_out_at ??
                                                            '-'}
                                                    </p>
                                                </div>
                                            ),
                                        )
                                    )}
                                </div>

                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b border-[#E7E2D8] bg-[#FAF9F6] font-semibold uppercase tracking-wider text-slate-600 dark:border-[#1F332B] dark:bg-[#0B1310] dark:text-slate-300">
                                            <tr>
                                                <th className="px-6 py-3.5">
                                                    Nama Karyawan
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Departemen &amp; Posisi
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Masuk
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Pulang
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Verifikasi
                                                </th>
                                                <th className="px-6 py-3.5">
                                                    Status
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#E7E2D8] dark:divide-[#1F332B]">
                                            {filteredTeamAttendances.length ===
                                            0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className="px-6 py-8 text-center text-slate-600 dark:text-slate-300"
                                                    >
                                                        Tidak ada data presensi
                                                        tim yang cocok dengan
                                                        filter.
                                                    </td>
                                                </tr>
                                            ) : (
                                                filteredTeamAttendances.map(
                                                    (
                                                        team: TeamAttendanceRecord,
                                                    ) => (
                                                        <tr
                                                            key={team.id}
                                                            className="transition hover:bg-[#FAF9F6] dark:hover:bg-[#192822]"
                                                        >
                                                            <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                                                                <div>
                                                                    {
                                                                        team.employee_name
                                                                    }
                                                                </div>
                                                                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                                                                    {
                                                                        team.employee_number
                                                                    }
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300">
                                                                <div>
                                                                    {
                                                                        team.department
                                                                    }
                                                                </div>
                                                                <div className="text-[11px]">
                                                                    {
                                                                        team.position
                                                                    }
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-800 dark:text-slate-200">
                                                                {team.clock_in_at
                                                                    ? `${team.clock_in_at} WIB`
                                                                    : '-'}
                                                            </td>
                                                            <td className="px-6 py-3.5 text-slate-800 dark:text-slate-200">
                                                                {team.clock_out_at
                                                                    ? `${team.clock_out_at} WIB`
                                                                    : '-'}
                                                            </td>
                                                            <td className="px-6 py-3.5">
                                                                {team.has_clock_in_photo &&
                                                                team.clock_in_photo_url ? (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setPhotoModalUrl(
                                                                                team.clock_in_photo_url ??
                                                                                    null,
                                                                            )
                                                                        }
                                                                        className="font-semibold text-[#064E3B] underline dark:text-emerald-300"
                                                                    >
                                                                        Lihat
                                                                        Swafoto
                                                                    </button>
                                                                ) : (
                                                                    <span className="text-slate-600 dark:text-slate-300">
                                                                        GPS Saja
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="px-6 py-3.5">
                                                                <span
                                                                    className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ${
                                                                        team.status ===
                                                                        'present'
                                                                            ? 'bg-[#ECFDF5] text-[#064E3B] dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                            : team.status ===
                                                                                'late'
                                                                              ? 'bg-[#FFFBEB] text-[#92400E] dark:bg-amber-950/60 dark:text-amber-300'
                                                                              : 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                                                                    }`}
                                                                >
                                                                    {team.status ===
                                                                    'present'
                                                                        ? 'Tepat Waktu'
                                                                        : team.status ===
                                                                            'late'
                                                                          ? `Terlambat (${team.late_minutes}m)`
                                                                          : team.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ),
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Selfie Photo Preview Modal */}
            <Modal
                show={photoModalUrl !== null}
                onClose={() => setPhotoModalUrl(null)}
                maxWidth="md"
            >
                <div className="p-6">
                    <div className="flex items-center justify-between border-b border-[#E7E2D8] pb-3 dark:border-[#1F332B]">
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                            Bukti Swafoto Presensi
                        </h3>
                        <button
                            type="button"
                            onClick={() => setPhotoModalUrl(null)}
                            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-600 hover:bg-[#FAF9F6] dark:text-slate-300"
                            aria-label="Tutup pratinjau swafoto"
                        >
                            X
                        </button>
                    </div>
                    {photoModalUrl && (
                        <img
                            src={photoModalUrl}
                            alt="Swafoto presensi terverifikasi"
                            className="mt-4 max-h-96 w-full rounded-xl object-contain"
                        />
                    )}
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
