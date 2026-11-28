<?php

declare(strict_types=1);

namespace App\Http\Controllers\Travel;

use App\Domain\Travel\Actions\ApproveBusinessTripFinanceAction;
use App\Domain\Travel\Actions\ApproveBusinessTripManagerAction;
use App\Domain\Travel\Actions\CreateBusinessTripAction;
use App\Domain\Travel\Actions\RejectBusinessTripAction;
use App\Domain\Travel\Actions\SettleBusinessTripAction;
use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Enums\TransportMode;
use App\Domain\Travel\Models\BusinessTrip;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BusinessTripController extends Controller
{
    /**
     * Display personal business trips and approval lists for managers/finance.
     */
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee?->load('department', 'position', 'branch');

        $isHrFinance = $user->hasRole(['super_admin', 'hr_admin', 'finance'])
            || $user->can('payroll.manage')
            || $user->can('attendance.manage');
        $isManager = $employee && $employee->subordinates()->exists();
        $canApprove = $isHrFinance || $isManager;

        $personalTrips = [];
        $stats = [
            'active_count' => 0,
            'completed_count' => 0,
            'total_advance' => 0.0,
            'total_cost' => 0.0,
        ];

        if ($employee) {
            $tripsQuery = BusinessTrip::with(['employee.department', 'managerApprover', 'financeApprover'])
                ->where('employee_id', $employee->id)
                ->orderByDesc('departure_date')
                ->orderByDesc('id');

            $allPersonal = $tripsQuery->get();

            $stats['active_count'] = $allPersonal->whereIn('status', [
                BusinessTripStatus::PENDING_MANAGER,
                BusinessTripStatus::PENDING_HR_FINANCE,
                BusinessTripStatus::APPROVED,
            ])->count();
            $stats['completed_count'] = $allPersonal->where('status', BusinessTripStatus::SETTLED)->count();
            $stats['total_advance'] = (float) $allPersonal->whereIn('status', [BusinessTripStatus::APPROVED, BusinessTripStatus::SETTLED])->sum('cash_advance_requested');
            $stats['total_cost'] = (float) $allPersonal->where('status', BusinessTripStatus::SETTLED)->sum('actual_cost');

            $personalTrips = $allPersonal->map(fn (BusinessTrip $bt) => $this->transformTrip($bt));
        }

        $pendingManagerApprovals = [];
        $pendingFinanceApprovals = [];

        if ($canApprove) {
            $baseApprovalQuery = BusinessTrip::with(['employee.department', 'employee.position']);

            if ($isManager && ! $isHrFinance && $employee) {
                $subordinateIds = $employee->subordinates()->pluck('id');
                $pendingManagerApprovals = (clone $baseApprovalQuery)
                    ->whereIn('employee_id', $subordinateIds)
                    ->where('status', BusinessTripStatus::PENDING_MANAGER)
                    ->orderBy('created_at', 'asc')
                    ->get()
                    ->map(fn (BusinessTrip $bt) => $this->transformTrip($bt));
            } else {
                $pendingManagerApprovals = (clone $baseApprovalQuery)
                    ->where('status', BusinessTripStatus::PENDING_MANAGER)
                    ->orderBy('created_at', 'asc')
                    ->get()
                    ->map(fn (BusinessTrip $bt) => $this->transformTrip($bt));
            }

            if ($isHrFinance) {
                $pendingFinanceApprovals = (clone $baseApprovalQuery)
                    ->where('status', BusinessTripStatus::PENDING_HR_FINANCE)
                    ->orderBy('created_at', 'asc')
                    ->get()
                    ->map(fn (BusinessTrip $bt) => $this->transformTrip($bt));
            }
        }

        return Inertia::render('Travel/Index', [
            'personalTrips' => $personalTrips,
            'stats' => $stats,
            'pendingManagerApprovals' => $pendingManagerApprovals,
            'pendingFinanceApprovals' => $pendingFinanceApprovals,
            'canApprove' => $canApprove,
            'isHrFinance' => $isHrFinance,
        ]);
    }

    /**
     * Show form for creating a new business trip request.
     */
    public function create(): Response
    {
        $transportModes = collect(TransportMode::cases())->map(fn (TransportMode $mode) => [
            'value' => $mode->value,
            'label' => $mode->label(),
        ]);

        return Inertia::render('Travel/Create', [
            'transportModes' => $transportModes,
        ]);
    }

    /**
     * Store newly created business trip request.
     */
    public function store(Request $request, CreateBusinessTripAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            abort(403, 'Profil karyawan tidak ditemukan.');
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'origin' => ['required', 'string', 'max:100'],
            'destination' => ['required', 'string', 'max:100'],
            'departure_date' => ['required', 'date'],
            'return_date' => ['required', 'date', 'after_or_equal:departure_date'],
            'transport_mode' => ['required', 'string', Rule::in(['plane', 'train', 'bus', 'company_car', 'rental_car', 'other'])],
            'purpose' => ['required', 'string', 'max:2000'],
            'per_diem_daily_rate' => ['nullable', 'numeric', 'min:0'],
            'estimated_transport_cost' => ['nullable', 'numeric', 'min:0'],
            'estimated_accommodation_cost' => ['nullable', 'numeric', 'min:0'],
            'estimated_other_cost' => ['nullable', 'numeric', 'min:0'],
            'cash_advance_requested' => ['nullable', 'numeric', 'min:0'],
        ], [
            'title.required' => 'Maksud / judul kegiatan dinas wajib diisi.',
            'origin.required' => 'Kota keberangkatan wajib diisi.',
            'destination.required' => 'Kota tujuan dinas wajib diisi.',
            'departure_date.required' => 'Tanggal keberangkatan wajib diisi.',
            'return_date.required' => 'Tanggal kembali dinas wajib diisi.',
            'return_date.after_or_equal' => 'Tanggal kembali tidak boleh mendahului tanggal keberangkatan.',
            'transport_mode.required' => 'Pilihan transportasi dinas wajib dipilih.',
            'purpose.required' => 'Rincian tugas / agenda perjalanan dinas wajib diisi.',
        ]);

        $action->execute($employee, $validated);

        return redirect()->route('business-trips.index')->with('success', 'Pengajuan Surat Perintah Perjalanan Dinas (SPPD) berhasil diajukan.');
    }

    /**
     * Display details of a business trip.
     */
    public function show(BusinessTrip $businessTrip, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $employee->id === $businessTrip->employee_id;
        $isManager = $employee && $businessTrip->employee->manager_id === $employee->id;
        $isHrFinance = $user->hasRole(['super_admin', 'hr_admin', 'finance'])
            || $user->can('payroll.manage')
            || $user->can('attendance.manage');

        if (! $isOwner && ! $isManager && ! $isHrFinance) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat rincian perjalanan dinas ini.');
        }

        $businessTrip->load(['employee.department', 'employee.position', 'employee.branch', 'managerApprover', 'financeApprover', 'settler']);

        return Inertia::render('Travel/Show', [
            'trip' => $this->transformTrip($businessTrip),
            'canApproveManager' => ($isManager || $isHrFinance) && $businessTrip->status === BusinessTripStatus::PENDING_MANAGER,
            'canApproveFinance' => $isHrFinance && $businessTrip->status === BusinessTripStatus::PENDING_HR_FINANCE,
            'canSettle' => ($isOwner || $isHrFinance) && $businessTrip->status === BusinessTripStatus::APPROVED,
        ]);
    }

    /**
     * Display official print-ready SPPD document.
     */
    public function printSppd(BusinessTrip $businessTrip, Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $employee->id === $businessTrip->employee_id;
        $isManager = $employee && $businessTrip->employee->manager_id === $employee->id;
        $isHrFinance = $user->hasRole(['super_admin', 'hr_admin', 'finance'])
            || $user->can('payroll.manage')
            || $user->can('attendance.manage');

        if (! $isOwner && ! $isManager && ! $isHrFinance) {
            abort(403, 'Anda tidak memiliki hak akses untuk mencetak SPPD ini.');
        }

        $businessTrip->load(['employee.department', 'employee.position', 'employee.branch.company', 'managerApprover', 'financeApprover']);

        return Inertia::render('Travel/Print', [
            'trip' => $this->transformTrip($businessTrip),
        ]);
    }

    /**
     * Manager approval (Level 1).
     */
    public function approveManager(BusinessTrip $businessTrip, ApproveBusinessTripManagerAction $action, Request $request): RedirectResponse
    {
        $action->execute($businessTrip, $request->user());

        return back()->with('success', 'Pengajuan perjalanan dinas disetujui atasan dan diteruskan ke HR/Finance.');
    }

    /**
     * HR / Finance approval (Level 2).
     */
    public function approveFinance(BusinessTrip $businessTrip, ApproveBusinessTripFinanceAction $action, Request $request): RedirectResponse
    {
        $action->execute($businessTrip, $request->user());

        return back()->with('success', 'Surat Perintah Perjalanan Dinas (SPPD) resmi disetujui dan diterbitkan.');
    }

    /**
     * Reject business trip request.
     */
    public function reject(BusinessTrip $businessTrip, RejectBusinessTripAction $action, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'reason.required' => 'Alasan penolakan perjalanan dinas wajib disertakan.',
            'reason.min' => 'Alasan penolakan minimal 3 karakter.',
        ]);

        $action->execute($businessTrip, $request->user(), $validated['reason']);

        return back()->with('success', 'Pengajuan perjalanan dinas telah ditolak.');
    }

    /**
     * Post-trip expense settlement.
     */
    public function settle(BusinessTrip $businessTrip, SettleBusinessTripAction $action, Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'actual_cost' => ['required', 'numeric', 'min:0'],
            'settlement_notes' => ['nullable', 'string', 'max:1000'],
        ], [
            'actual_cost.required' => 'Biaya riil perjalanan dinas wajib diisi.',
        ]);

        $action->execute($businessTrip, $request->user(), $validated);

        return back()->with('success', 'Pertanggungjawaban biaya perjalanan dinas berhasil disimpan.');
    }

    /**
     * Transform BusinessTrip model into structured array.
     *
     * @return array<string, mixed>
     */
    private function transformTrip(BusinessTrip $bt): array
    {
        $advance = (float) $bt->cash_advance_requested;
        $actual = $bt->actual_cost !== null ? (float) $bt->actual_cost : null;
        $balanceDifference = $actual !== null ? $actual - $advance : null;

        return [
            'id' => $bt->id,
            'uuid' => $bt->uuid,
            'sppd_number' => $bt->sppd_number,
            'title' => $bt->title,
            'employee_name' => $bt->employee?->full_name,
            'employee_number' => $bt->employee?->employee_number,
            'department' => $bt->employee?->department?->name ?? '-',
            'position' => $bt->employee?->position?->name ?? '-',
            'branch' => $bt->employee?->branch?->name ?? '-',
            'company_name' => $bt->employee?->branch?->company?->name ?? 'PeopleHub Corporation',
            'origin' => $bt->origin,
            'destination' => $bt->destination,
            'departure_date' => $bt->departure_date->format('Y-m-d'),
            'formatted_departure_date' => $bt->departure_date->translatedFormat('d M Y'),
            'return_date' => $bt->return_date->format('Y-m-d'),
            'formatted_return_date' => $bt->return_date->translatedFormat('d M Y'),
            'total_days' => $bt->total_days,
            'transport_mode' => $bt->transport_mode->value,
            'transport_label' => $bt->transport_mode->label(),
            'purpose' => $bt->purpose,
            'per_diem_daily_rate' => (float) $bt->per_diem_daily_rate,
            'per_diem_total' => (float) $bt->per_diem_total,
            'estimated_transport_cost' => (float) $bt->estimated_transport_cost,
            'estimated_accommodation_cost' => (float) $bt->estimated_accommodation_cost,
            'estimated_other_cost' => (float) $bt->estimated_other_cost,
            'total_estimated_cost' => (float) $bt->total_estimated_cost,
            'cash_advance_requested' => $advance,
            'actual_cost' => $actual,
            'balance_difference' => $balanceDifference,
            'settlement_notes' => $bt->settlement_notes,
            'status' => $bt->status->value,
            'status_label' => $bt->status->label(),
            'status_color' => $bt->status->color(),
            'rejection_reason' => $bt->rejection_reason,
            'manager_approved_by_name' => $bt->managerApprover?->name,
            'manager_approved_at' => $bt->manager_approved_at?->translatedFormat('d M Y H:i'),
            'finance_approved_by_name' => $bt->financeApprover?->name,
            'finance_approved_at' => $bt->finance_approved_at?->translatedFormat('d M Y H:i'),
            'settled_at' => $bt->settled_at?->translatedFormat('d M Y H:i'),
            'created_at' => $bt->created_at?->translatedFormat('d M Y H:i'),
        ];
    }
}
