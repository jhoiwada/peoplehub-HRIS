<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Organization\Models\Company;
use App\Domain\Payroll\Actions\ApprovePayrollPeriodAction;
use App\Domain\Payroll\Actions\CalculatePayrollPeriodAction;
use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Domain\Payroll\Enums\PayslipStatus;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Domain\Payroll\Models\Payslip;
use App\Http\Requests\StorePayrollPeriodRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PayrollController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isManagerOrAdmin = $user->can('payroll.view') || $user->hasRole('super_admin');

        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $periods = null;
        $stats = null;

        if ($isManagerOrAdmin && $companyId) {
            $periods = PayrollPeriod::where('company_id', $companyId)
                ->withCount('payslips')
                ->latest('start_date')
                ->paginate(10)
                ->through(fn ($period) => [
                    'id' => $period->id,
                    'name' => $period->name,
                    'start_date' => $period->start_date->format('Y-m-d'),
                    'end_date' => $period->end_date->format('Y-m-d'),
                    'payment_date' => $period->payment_date->format('Y-m-d'),
                    'status' => $period->status->value,
                    'status_label' => $period->status->label(),
                    'total_gross' => (float) $period->total_gross,
                    'total_tax' => (float) $period->total_tax,
                    'total_take_home_pay' => (float) $period->total_take_home_pay,
                    'payslips_count' => $period->payslips_count,
                    'is_locked' => $period->isLocked(),
                ]);

            $stats = [
                'total_periods' => PayrollPeriod::where('company_id', $companyId)->count(),
                'pending_approval' => PayrollPeriod::where('company_id', $companyId)->where('status', PayrollPeriodStatus::CALCULATED)->count(),
                'latest_thp_payout' => (float) PayrollPeriod::where('company_id', $companyId)->whereIn('status', [PayrollPeriodStatus::APPROVED, PayrollPeriodStatus::PAID])->latest('payment_date')->value('total_take_home_pay') ?? 0,
            ];
        }

        // Employee's personal published payslips
        $personalPayslips = [];
        if ($user->employee) {
            $personalPayslips = Payslip::where('employee_id', $user->employee->id)
                ->where('status', PayslipStatus::PUBLISHED)
                ->with('payrollPeriod')
                ->latest('id')
                ->get()
                ->map(fn ($p) => [
                    'id' => $p->id,
                    'uuid' => $p->uuid,
                    'period_name' => $p->payrollPeriod->name,
                    'payment_date' => $p->payrollPeriod->payment_date->format('d M Y'),
                    'gross_income' => (float) $p->gross_income,
                    'total_deductions' => (float) $p->total_deductions,
                    'take_home_pay' => (float) $p->take_home_pay,
                    'status' => $p->status->value,
                ]);
        }

        return Inertia::render('Payroll/Index', [
            'canManagePayroll' => $isManagerOrAdmin,
            'periods' => $periods,
            'stats' => $stats,
            'personalPayslips' => $personalPayslips,
        ]);
    }

    public function create(Request $request): Response
    {
        $this->authorizePayrollManage($request);

        $companies = Company::all(['id', 'name']);
        $defaultCompanyId = $request->user()->employee?->company_id ?? $companies->first()?->id;

        return Inertia::render('Payroll/Create', [
            'companies' => $companies,
            'defaultCompanyId' => $defaultCompanyId,
        ]);
    }

    public function store(StorePayrollPeriodRequest $request): RedirectResponse
    {
        $data = $request->validated();
        if (empty($data['company_id'])) {
            $data['company_id'] = $request->user()->employee?->company_id ?? Company::firstOrFail()->id;
        }

        $data['status'] = PayrollPeriodStatus::DRAFT;

        $period = PayrollPeriod::create($data);

        return redirect()->route('payroll.show', $period)->with('success', 'Periode penggajian baru berhasil dibuat.');
    }

    public function show(Request $request, PayrollPeriod $payroll): Response
    {
        $this->authorizePayrollView($request);

        $payroll->load(['company', 'processor:id,name', 'approver:id,name']);

        $payslips = $payroll->payslips()
            ->with(['employee.position', 'employee.department'])
            ->get()
            ->map(fn ($p) => [
                'id' => $p->id,
                'uuid' => $p->uuid,
                'employee_name' => $p->employee->full_name,
                'employee_number' => $p->employee->employee_number,
                'position' => $p->employee->position?->name ?? 'Staff',
                'department' => $p->employee->department?->name ?? 'Umum',
                'basic_salary' => (float) $p->basic_salary,
                'fixed_allowance' => (float) $p->fixed_allowance,
                'variable_allowances' => (float) $p->variable_allowances,
                'overtime_amount' => (float) $p->overtime_amount,
                'gross_income' => (float) $p->gross_income,
                'bpjs_employee' => (float) $p->getEmployeeBpjsTotalAttribute(),
                'bpjs_company' => (float) $p->getCompanyBpjsTotalAttribute(),
                'pph21_amount' => (float) $p->pph21_amount,
                'ter_rate' => (float) $p->ter_rate,
                'ter_category' => $p->ter_category,
                'total_deductions' => (float) $p->total_deductions,
                'take_home_pay' => (float) $p->take_home_pay,
                'status' => $p->status->value,
            ]);

        return Inertia::render('Payroll/Show', [
            'period' => [
                'id' => $payroll->id,
                'name' => $payroll->name,
                'company_name' => $payroll->company->name,
                'start_date' => $payroll->start_date->format('Y-m-d'),
                'end_date' => $payroll->end_date->format('Y-m-d'),
                'payment_date' => $payroll->payment_date->format('Y-m-d'),
                'status' => $payroll->status->value,
                'status_label' => $payroll->status->label(),
                'total_gross' => (float) $payroll->total_gross,
                'total_tax' => (float) $payroll->total_tax,
                'total_take_home_pay' => (float) $payroll->total_take_home_pay,
                'is_locked' => $payroll->isLocked(),
                'processed_by' => $payroll->processor?->name,
                'approved_by' => $payroll->approver?->name,
                'approved_at' => $payroll->approved_at?->format('d M Y H:i'),
            ],
            'payslips' => $payslips,
        ]);
    }

    public function calculate(Request $request, PayrollPeriod $payroll, CalculatePayrollPeriodAction $action): RedirectResponse
    {
        $user = $request->user();
        if (! $user->can('payroll.run') && ! $user->hasRole('super_admin')) {
            abort(403, 'Anda tidak memiliki hak untuk menjalankan kalkulasi penggajian.');
        }

        $action->execute($payroll, $user);

        return redirect()->route('payroll.show', $payroll)->with('success', 'Kalkulasi penggajian berhasil diproses.');
    }

    public function approve(Request $request, PayrollPeriod $payroll, ApprovePayrollPeriodAction $action): RedirectResponse
    {
        $this->authorizePayrollManage($request);

        $action->execute($payroll, $request->user());

        return redirect()->route('payroll.show', $payroll)->with('success', 'Periode penggajian telah disetujui dan slip gaji resmi diterbitkan.');
    }

    public function payslip(Request $request, Payslip $payslip): Response
    {
        $user = $request->user();
        $isOwner = $user->employee && $user->employee->id === $payslip->employee_id;
        $canViewAny = $user->can('payslip.view_any') || $user->hasRole('super_admin');

        if (! $isOwner && ! $canViewAny) {
            abort(403, 'Anda tidak berhak melihat slip gaji ini.');
        }

        // Non-admins can only view published payslips
        if (! $canViewAny && $payslip->status !== PayslipStatus::PUBLISHED) {
            abort(404, 'Slip gaji belum diterbitkan.');
        }

        $payslip->load([
            'payrollPeriod.company',
            'employee.position',
            'employee.department',
            'employee.branch',
        ]);

        return Inertia::render('Payroll/Payslip', [
            'payslip' => [
                'id' => $payslip->id,
                'uuid' => $payslip->uuid,
                'period_name' => $payslip->payrollPeriod->name,
                'payment_date' => $payslip->payrollPeriod->payment_date->format('d F Y'),
                'date_range' => $payslip->payrollPeriod->start_date->format('d M Y').' - '.$payslip->payrollPeriod->end_date->format('d M Y'),
                'company' => [
                    'name' => $payslip->payrollPeriod->company->name,
                    'address' => $payslip->employee->branch?->address ?? 'Jakarta, Indonesia',
                ],
                'employee' => [
                    'full_name' => $payslip->employee->full_name,
                    'employee_number' => $payslip->employee->employee_number,
                    'position' => $payslip->employee->position?->name ?? 'Staff',
                    'department' => $payslip->employee->department?->name ?? 'General',
                    'branch' => $payslip->employee->branch?->name ?? 'Kantor Pusat',
                    'ptkp_status' => $payslip->ptkp_status,
                    'bank_name' => $payslip->employee->bank_name,
                    'bank_account_no' => $payslip->employee->masked_bank_account_no,
                ],
                'earnings' => [
                    'basic_salary' => (float) $payslip->basic_salary,
                    'fixed_allowance' => (float) $payslip->fixed_allowance,
                    'variable_allowances' => (float) $payslip->variable_allowances,
                    'overtime_amount' => (float) $payslip->overtime_amount,
                    'gross_income' => (float) $payslip->gross_income,
                ],
                'deductions' => [
                    'pph21' => (float) $payslip->pph21_amount,
                    'ter_rate' => (float) $payslip->ter_rate,
                    'ter_category' => $payslip->ter_category,
                    'bpjs_health_employee' => (float) $payslip->bpjs_health_employee,
                    'bpjs_jht_employee' => (float) $payslip->bpjs_jht_employee,
                    'bpjs_jp_employee' => (float) $payslip->bpjs_jp_employee,
                    'bpjs_employee_total' => (float) $payslip->getEmployeeBpjsTotalAttribute(),
                    'other_deductions' => (float) $payslip->other_deductions,
                    'total_deductions' => (float) $payslip->total_deductions,
                ],
                'company_contributions' => [
                    'bpjs_health_company' => (float) $payslip->bpjs_health_company,
                    'bpjs_jkk_company' => (float) $payslip->bpjs_jkk_company,
                    'bpjs_jkm_company' => (float) $payslip->bpjs_jkm_company,
                    'bpjs_jht_company' => (float) $payslip->bpjs_jht_company,
                    'bpjs_jp_company' => (float) $payslip->bpjs_jp_company,
                    'total_company' => (float) $payslip->getCompanyBpjsTotalAttribute(),
                ],
                'take_home_pay' => (float) $payslip->take_home_pay,
                'status' => $payslip->status->value,
            ],
        ]);
    }

    private function authorizePayrollView(Request $request): void
    {
        $user = $request->user();
        if (! $user->can('payroll.view') && ! $user->hasRole('super_admin')) {
            abort(403, 'Akses terbatas untuk bagian penggajian.');
        }
    }

    private function authorizePayrollManage(Request $request): void
    {
        $user = $request->user();
        if (! $user->can('payroll.manage') && ! $user->hasRole('super_admin')) {
            abort(403, 'Akses terbatas untuk otorisasi manajerial penggajian.');
        }
    }
}
