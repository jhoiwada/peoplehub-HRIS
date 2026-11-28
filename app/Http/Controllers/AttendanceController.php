<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Attendance\Actions\ClockInAction;
use App\Domain\Attendance\Actions\ClockOutAction;
use App\Domain\Attendance\Enums\AttendanceSource;
use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\Shift;
use App\Domain\Attendance\Models\WorkSchedule;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AttendanceController extends Controller
{
    /**
     * Display the employee self-service attendance dashboard and history.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee?->load('branch', 'company', 'position', 'department');

        $isHrAdmin = $user->hasRole(['super_admin', 'hr_admin']) || $user->can('attendance.manage');
        $timezone = $employee?->branch?->timezone ?? 'Asia/Jakarta';
        $today = CarbonImmutable::now($timezone)->toDateString();
        $startOfMonth = CarbonImmutable::now($timezone)->startOfMonth()->toDateString();
        $endOfMonth = CarbonImmutable::now($timezone)->endOfMonth()->toDateString();

        $todayAttendance = null;
        $activeShift = null;
        $monthlyStats = [
            'present_days' => 0,
            'late_days' => 0,
            'early_leave_days' => 0,
            'total_work_hours' => 0,
        ];
        $recentAttendances = [];

        if ($employee) {
            $todayAttendance = Attendance::with('shift')
                ->where('employee_id', $employee->id)
                ->whereDate('date', $today)
                ->first();

            $schedule = WorkSchedule::with('shift')
                ->where('employee_id', $employee->id)
                ->whereDate('date', $today)
                ->first();

            $activeShift = $schedule?->shift ?? Shift::where('company_id', $employee->company_id)
                ->where('is_active', true)
                ->first();

            $monthAttendances = Attendance::where('employee_id', $employee->id)
                ->whereBetween('date', [$startOfMonth, $endOfMonth])
                ->get();

            $monthlyStats = [
                'present_days' => $monthAttendances->whereIn('status', [AttendanceStatus::PRESENT, AttendanceStatus::LATE])->count(),
                'late_days' => $monthAttendances->where('status', AttendanceStatus::LATE)->count(),
                'early_leave_days' => $monthAttendances->filter(fn ($a) => $a->early_leave_minutes > 0)->count(),
                'total_work_hours' => round($monthAttendances->sum('work_minutes') / 60, 1),
            ];

            $recentAttendances = Attendance::with('shift')
                ->where('employee_id', $employee->id)
                ->orderByDesc('date')
                ->limit(30)
                ->get()
                ->map(fn (Attendance $a) => [
                    'id' => $a->id,
                    'date' => $a->date?->format('Y-m-d') ?? (string) $a->date,
                    'formatted_date' => $a->date?->translatedFormat('d M Y') ?? (string) $a->date,
                    'day_name' => $a->date?->translatedFormat('l') ?? '',
                    'shift_name' => $a->shift?->name ?? 'Reguler',
                    'clock_in_at' => $a->clock_in_at?->format('H:i') ?? null,
                    'clock_out_at' => $a->clock_out_at?->format('H:i') ?? null,
                    'clock_in_distance_m' => $a->clock_in_distance_m,
                    'clock_out_distance_m' => $a->clock_out_distance_m,
                    'has_clock_in_photo' => ! empty($a->clock_in_photo_path),
                    'has_clock_out_photo' => ! empty($a->clock_out_photo_path),
                    'clock_in_photo_url' => $a->clock_in_photo_path ? route('attendance.photo', [$a->id, 'clock-in']) : null,
                    'status' => $a->status->value,
                    'status_label' => match ($a->status) {
                        AttendanceStatus::PRESENT => 'Tepat Waktu',
                        AttendanceStatus::LATE => 'Terlambat',
                        AttendanceStatus::ABSENT => 'Tidak Hadir',
                        AttendanceStatus::LEAVE => 'Cuti',
                        AttendanceStatus::HOLIDAY => 'Hari Libur',
                        AttendanceStatus::OFF => 'Libur Shift',
                    },
                    'late_minutes' => $a->late_minutes,
                    'early_leave_minutes' => $a->early_leave_minutes,
                    'work_minutes' => $a->work_minutes,
                ]);
        }

        $todayTeamAttendances = [];
        if ($isHrAdmin) {
            $todayTeamAttendances = Attendance::with(['employee.department', 'employee.position', 'shift'])
                ->whereDate('date', $today)
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(fn (Attendance $a) => [
                    'id' => $a->id,
                    'employee_name' => $a->employee->full_name,
                    'employee_number' => $a->employee->employee_number,
                    'department' => $a->employee->department?->name ?? '-',
                    'position' => $a->employee->position?->name ?? '-',
                    'shift_name' => $a->shift?->name ?? 'Reguler',
                    'clock_in_at' => $a->clock_in_at?->format('H:i') ?? null,
                    'clock_out_at' => $a->clock_out_at?->format('H:i') ?? null,
                    'clock_in_distance_m' => $a->clock_in_distance_m,
                    'clock_out_distance_m' => $a->clock_out_distance_m,
                    'has_clock_in_photo' => ! empty($a->clock_in_photo_path),
                    'clock_in_photo_url' => $a->clock_in_photo_path ? route('attendance.photo', [$a->id, 'clock-in']) : null,
                    'status' => $a->status->value,
                    'late_minutes' => $a->late_minutes,
                    'work_minutes' => $a->work_minutes,
                ]);
        }

        return Inertia::render('Attendance/Index', [
            'employee' => $employee ? [
                'id' => $employee->id,
                'full_name' => $employee->full_name,
                'employee_number' => $employee->employee_number,
                'branch' => $employee->branch ? [
                    'id' => $employee->branch->id,
                    'name' => $employee->branch->name,
                    'latitude' => (float) $employee->branch->latitude,
                    'longitude' => (float) $employee->branch->longitude,
                    'geofence_radius_m' => $employee->branch->geofence_radius_m,
                ] : null,
            ] : null,
            'todayAttendance' => $todayAttendance ? [
                'id' => $todayAttendance->id,
                'date' => $todayAttendance->date?->format('Y-m-d') ?? (string) $todayAttendance->date,
                'clock_in_at' => $todayAttendance->clock_in_at?->format('H:i:s'),
                'clock_out_at' => $todayAttendance->clock_out_at?->format('H:i:s'),
                'clock_in_time_short' => $todayAttendance->clock_in_at?->format('H:i'),
                'clock_out_time_short' => $todayAttendance->clock_out_at?->format('H:i'),
                'clock_in_distance_m' => $todayAttendance->clock_in_distance_m,
                'clock_out_distance_m' => $todayAttendance->clock_out_distance_m,
                'has_clock_in_photo' => ! empty($todayAttendance->clock_in_photo_path),
                'has_clock_out_photo' => ! empty($todayAttendance->clock_out_photo_path),
                'clock_in_photo_url' => $todayAttendance->clock_in_photo_path ? route('attendance.photo', [$todayAttendance->id, 'clock-in']) : null,
                'clock_out_photo_url' => $todayAttendance->clock_out_photo_path ? route('attendance.photo', [$todayAttendance->id, 'clock-out']) : null,
                'status' => $todayAttendance->status->value,
                'late_minutes' => $todayAttendance->late_minutes,
                'early_leave_minutes' => $todayAttendance->early_leave_minutes,
                'work_minutes' => $todayAttendance->work_minutes,
            ] : null,
            'shift' => $activeShift ? [
                'id' => $activeShift->id,
                'name' => $activeShift->name,
                'code' => $activeShift->code,
                'start_time' => substr($activeShift->start_time, 0, 5),
                'end_time' => substr($activeShift->end_time, 0, 5),
                'break_minutes' => $activeShift->break_minutes,
                'late_tolerance_min' => $activeShift->late_tolerance_min,
            ] : null,
            'monthlyStats' => $monthlyStats,
            'recentAttendances' => $recentAttendances,
            'todayTeamAttendances' => $todayTeamAttendances,
            'isHrAdmin' => $isHrAdmin,
            'todayDate' => CarbonImmutable::now($timezone)->translatedFormat('l, d F Y'),
        ]);
    }

    /**
     * Handle employee clock-in request with optional selfie verification photo.
     */
    public function clockIn(Request $request, ClockInAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'latitude.required' => 'Koordinat garis lintang (latitude) wajib disertakan.',
            'longitude.required' => 'Koordinat garis bujur (longitude) wajib disertakan.',
            'photo.image' => 'Berkas swafoto presensi harus berupa gambar yang valid.',
            'photo.mimes' => 'Format swafoto hanya mendukung JPG, PNG, atau WebP.',
            'photo.max' => 'Ukuran berkas swafoto maksimal 2 MB.',
        ]);

        $employee = $request->user()->employee;
        if (! $employee) {
            return back()->withErrors([
                'clock_in' => 'Akun Anda belum ditautkan dengan data karyawan. Hubungi HR Administrator.',
            ]);
        }

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('attendance-selfies/'.now()->format('Y/m'), 'local');
        }

        $action->execute(
            employee: $employee,
            lat: (float) $validated['latitude'],
            lng: (float) $validated['longitude'],
            photoPath: $photoPath,
            source: AttendanceSource::WEB,
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return back()->with('success', 'Presensi masuk (Clock In) berhasil dicatat.');
    }

    /**
     * Handle employee clock-out request with optional selfie verification photo.
     */
    public function clockOut(Request $request, ClockOutAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'latitude.required' => 'Koordinat garis lintang (latitude) wajib disertakan.',
            'longitude.required' => 'Koordinat garis bujur (longitude) wajib disertakan.',
            'photo.image' => 'Berkas swafoto presensi harus berupa gambar yang valid.',
            'photo.max' => 'Ukuran berkas swafoto maksimal 2 MB.',
        ]);

        $employee = $request->user()->employee;
        if (! $employee) {
            return back()->withErrors([
                'clock_out' => 'Akun Anda belum ditautkan dengan data karyawan. Hubungi HR Administrator.',
            ]);
        }

        $photoPath = null;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('attendance-selfies/'.now()->format('Y/m'), 'local');
        }

        $action->execute(
            employee: $employee,
            lat: (float) $validated['latitude'],
            lng: (float) $validated['longitude'],
            photoPath: $photoPath
        );

        return back()->with('success', 'Presensi pulang (Clock Out) berhasil dicatat. Terima kasih atas dedikasi kerja Anda hari ini.');
    }

    /**
     * Stream private attendance selfie photo strictly to authorized viewers.
     */
    public function showPhoto(Request $request, Attendance $attendance, string $type): StreamedResponse
    {
        abort_unless(in_array($type, ['clock-in', 'clock-out'], true), 404);

        $user = $request->user();
        $employee = $user->employee;
        $isOwner = $employee && $employee->id === $attendance->employee_id;
        $isManager = $employee && $attendance->employee?->manager_id === $employee->id;
        $isHr = $user->hasAnyRole(['super_admin', 'hr_admin']) || $user->can('attendance.manage');

        abort_unless($isOwner || $isManager || $isHr, 403, 'Anda tidak berwenang melihat foto presensi ini.');

        $path = $type === 'clock-in' ? $attendance->clock_in_photo_path : $attendance->clock_out_photo_path;
        abort_unless($path && Storage::disk('local')->exists($path), 404);

        return Storage::disk('local')->response($path);
    }
}
