<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Organization\Models\Company;
use App\Domain\Reimbursement\Actions\ApproveReimbursementAction;
use App\Domain\Reimbursement\Actions\MarkReimbursementPaidAction;
use App\Domain\Reimbursement\Actions\RejectReimbursementAction;
use App\Domain\Reimbursement\Actions\SubmitReimbursementRequestAction;
use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Domain\Reimbursement\Models\ReimbursementType;
use App\Http\Requests\StoreReimbursementRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ReimbursementController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrOrFinance = $user->hasRole('hr_admin') || $user->hasRole('payroll_officer') || $user->can('employee.view');
        $isManager = ($employee && $employee->subordinates()->exists()) || $user->hasRole('manager');
        $canApprove = $isSuperAdmin || $isHrOrFinance || $isManager;

        // My Claims (ESS)
        $myClaims = [];
        if ($employee) {
            $myClaims = ReimbursementRequest::where('employee_id', $employee->id)
                ->with('type')
                ->latest('claim_date')
                ->get()
                ->map(fn ($r) => [
                    'id' => $r->id,
                    'uuid' => $r->uuid,
                    'type_name' => $r->type->name,
                    'type_code' => $r->type->code,
                    'claim_date' => $r->claim_date->format('d M Y'),
                    'amount' => (float) $r->amount,
                    'description' => $r->description,
                    'status' => $r->status->value,
                    'status_label' => $r->status->label(),
                    'has_receipt' => (bool) $r->receipt_path,
                ]);
        }

        // Approvals inbox
        $pendingApprovals = [];
        if ($canApprove) {
            $approvalsQuery = ReimbursementRequest::query()->with(['employee.position', 'type']);

            if ($isSuperAdmin || $isHrOrFinance) {
                $approvalsQuery->whereIn('status', [
                    ReimbursementStatus::PENDING,
                    ReimbursementStatus::APPROVED_BY_MANAGER,
                ]);
            } else {
                $approvalsQuery->where('status', ReimbursementStatus::PENDING)
                    ->whereHas('employee', fn ($q) => $q->where('manager_id', $employee?->id));
            }

            $pendingApprovals = $approvalsQuery->latest('claim_date')
                ->get()
                ->map(fn ($r) => [
                    'id' => $r->id,
                    'uuid' => $r->uuid,
                    'employee_name' => $r->employee->full_name,
                    'position' => $r->employee->position?->name ?? 'Staff',
                    'type_name' => $r->type->name,
                    'claim_date' => $r->claim_date->format('d M Y'),
                    'amount' => (float) $r->amount,
                    'status' => $r->status->value,
                    'status_label' => $r->status->label(),
                ]);
        }

        // Stats
        $companyId = $employee?->company_id ?? Company::first()?->id;
        $stats = [
            'total_submitted_month' => (float) ReimbursementRequest::whereHas('employee', fn ($q) => $q->where('company_id', $companyId))
                ->whereMonth('claim_date', now()->month)
                ->whereYear('claim_date', now()->year)
                ->sum('amount'),
            'pending_count' => count($pendingApprovals),
            'total_paid_month' => (float) ReimbursementRequest::whereHas('employee', fn ($q) => $q->where('company_id', $companyId))
                ->where('status', ReimbursementStatus::PAID)
                ->whereMonth('paid_at', now()->month)
                ->whereYear('paid_at', now()->year)
                ->sum('amount'),
        ];

        return Inertia::render('Reimbursement/Index', [
            'myClaims' => $myClaims,
            'pendingApprovals' => $pendingApprovals,
            'canApprove' => $canApprove,
            'stats' => $stats,
        ]);
    }

    public function create(Request $request): Response
    {
        $employee = $request->user()->employee;
        if (! $employee) {
            abort(403, 'Hanya karyawan terdaftar yang dapat mengajukan reimbursement.');
        }

        $types = ReimbursementType::where('company_id', $employee->company_id)
            ->where('is_active', true)
            ->get(['id', 'code', 'name', 'description', 'max_amount_per_claim', 'requires_receipt']);

        return Inertia::render('Reimbursement/Create', [
            'types' => $types,
        ]);
    }

    public function store(StoreReimbursementRequest $request, SubmitReimbursementRequestAction $action): RedirectResponse
    {
        $employee = $request->user()->employee;
        $validated = $request->validated();

        $claim = $action->execute(
            $employee,
            (int) $validated['reimbursement_type_id'],
            $validated['claim_date'],
            (float) $validated['amount'],
            $validated['description'],
            $request->file('receipt')
        );

        return redirect()->route('reimbursement.show', $claim->uuid)->with('success', 'Pengajuan reimbursement berhasil dikirim.');
    }

    public function show(Request $request, ReimbursementRequest $reimbursement): Response
    {
        $user = $request->user();
        $employee = $user->employee;

        $isOwner = $employee && $employee->id === $reimbursement->employee_id;
        $isManager = $employee && $employee->id === $reimbursement->employee->manager_id;
        $isHrOrFinance = $user->hasRole('hr_admin') || $user->hasRole('payroll_officer') || $user->can('employee.view');
        $isSuperAdmin = $user->hasRole('super_admin');

        if (! $isOwner && ! $isManager && ! $isHrOrFinance && ! $isSuperAdmin) {
            abort(403, 'Anda tidak berhak melihat pengajuan klaim ini.');
        }

        $reimbursement->load([
            'employee.position',
            'employee.department',
            'employee.branch',
            'type',
            'managerApprover',
            'financeApprover',
        ]);

        $receiptUrl = null;
        if ($reimbursement->receipt_path) {
            $receiptUrl = Storage::disk('public')->url($reimbursement->receipt_path);
        }

        return Inertia::render('Reimbursement/Show', [
            'claim' => [
                'id' => $reimbursement->id,
                'uuid' => $reimbursement->uuid,
                'employee' => [
                    'name' => $reimbursement->employee->full_name,
                    'number' => $reimbursement->employee->employee_number,
                    'position' => $reimbursement->employee->position?->name ?? 'Staff',
                    'department' => $reimbursement->employee->department?->name ?? 'Umum',
                    'branch' => $reimbursement->employee->branch?->name ?? 'Kantor Pusat',
                    'bank_name' => $reimbursement->employee->bank_name,
                    'bank_account_no' => $reimbursement->employee->masked_bank_account_no,
                ],
                'type_name' => $reimbursement->type->name,
                'type_code' => $reimbursement->type->code,
                'claim_date' => $reimbursement->claim_date->format('d M Y'),
                'amount' => (float) $reimbursement->amount,
                'description' => $reimbursement->description,
                'receipt_url' => $receiptUrl,
                'receipt_name' => $reimbursement->receipt_original_name,
                'status' => $reimbursement->status->value,
                'status_label' => $reimbursement->status->label(),
                'rejection_reason' => $reimbursement->rejection_reason,
                'manager_approver' => $reimbursement->managerApprover?->name,
                'manager_approved_at' => $reimbursement->approved_by_manager_at?->format('d M Y H:i'),
                'finance_approver' => $reimbursement->financeApprover?->name,
                'finance_approved_at' => $reimbursement->approved_by_finance_at?->format('d M Y H:i'),
                'paid_at' => $reimbursement->paid_at?->format('d M Y H:i'),
                'created_at' => $reimbursement->created_at->format('d M Y H:i'),
            ],
            'canApprove' => ($isManager && $reimbursement->status === ReimbursementStatus::PENDING) ||
                (($isHrOrFinance || $isSuperAdmin) && in_array($reimbursement->status, [ReimbursementStatus::PENDING, ReimbursementStatus::APPROVED_BY_MANAGER], true)),
            'canMarkPaid' => ($isHrOrFinance || $isSuperAdmin) && $reimbursement->status === ReimbursementStatus::APPROVED,
        ]);
    }

    public function approve(Request $request, ReimbursementRequest $reimbursement, ApproveReimbursementAction $action): RedirectResponse
    {
        $action->execute($reimbursement, $request->user());

        return redirect()->route('reimbursement.show', $reimbursement->uuid)->with('success', 'Persetujuan reimbursement berhasil diproses.');
    }

    public function reject(Request $request, ReimbursementRequest $reimbursement, RejectReimbursementAction $action): RedirectResponse
    {
        $validated = $request->validate([
            'rejection_reason' => ['required', 'string', 'max:500'],
        ]);

        $action->execute($reimbursement, $request->user(), $validated['rejection_reason']);

        return redirect()->route('reimbursement.show', $reimbursement->uuid)->with('success', 'Pengajuan reimbursement telah ditolak.');
    }

    public function markPaid(Request $request, ReimbursementRequest $reimbursement, MarkReimbursementPaidAction $action): RedirectResponse
    {
        $user = $request->user();
        if (! $user->hasRole('super_admin') && ! $user->hasRole('hr_admin') && ! $user->hasRole('payroll_officer')) {
            abort(403, 'Akses terbatas untuk bagian keuangan / HR.');
        }

        $action->execute($reimbursement, $user);

        return redirect()->route('reimbursement.show', $reimbursement->uuid)->with('success', 'Klaim reimbursement berhasil ditandai telah dicairkan.');
    }
}
