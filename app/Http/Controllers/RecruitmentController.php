<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Recruitment\Actions\ConvertApplicantToEmployeeAction;
use App\Domain\Recruitment\Actions\CreateJobPostingAction;
use App\Domain\Recruitment\Actions\SubmitApplicationAction;
use App\Domain\Recruitment\Actions\UpdateApplicationStageAction;
use App\Domain\Recruitment\Enums\ApplicationStage;
use App\Domain\Recruitment\Enums\JobPostingStatus;
use App\Domain\Recruitment\Models\JobApplication;
use App\Domain\Recruitment\Models\JobPosting;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RecruitmentController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        $query = JobPosting::with(['department', 'position'])
            ->withCount('applications')
            ->orderByDesc('created_at');

        if (! $canManage) {
            $query->where('status', JobPostingStatus::PUBLISHED);
        } elseif ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('department_id')) {
            $query->where('department_id', $request->input('department_id'));
        }

        $jobs = $query->paginate(12)->through(fn (JobPosting $job) => [
            'id' => $job->id,
            'uuid' => $job->uuid,
            'job_code' => $job->job_code,
            'title' => $job->title,
            'department_name' => $job->department?->name ?? 'Divisi',
            'position_name' => $job->position?->name,
            'employment_type' => $job->employment_type?->label() ?? 'Penuh Waktu',
            'slots' => $job->slots,
            'status' => $job->status->value,
            'status_label' => $job->status->label(),
            'status_variant' => $job->status->badgeVariant(),
            'applications_count' => $job->applications_count,
            'published_at' => $job->published_at?->format('d M Y'),
        ]);

        $departments = Department::orderBy('name')->get(['id', 'name']);

        return Inertia::render('Recruitment/Jobs/Index', [
            'jobs' => $jobs,
            'departments' => $departments,
            'canManage' => $canManage,
            'filters' => [
                'status' => $request->input('status', ''),
                'department_id' => $request->input('department_id', ''),
            ],
        ]);
    }

    public function create(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat membuka lowongan pekerjaan baru.');
        }

        $departments = Department::orderBy('name')->get(['id', 'name']);
        $positions = Position::orderBy('name')->get(['id', 'name', 'department_id']);

        return Inertia::render('Recruitment/Jobs/Create', [
            'departments' => $departments,
            'positions' => $positions,
            'employmentTypes' => array_map(fn (EmploymentStatus $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ], EmploymentStatus::cases()),
        ]);
    }

    public function store(Request $request, CreateJobPostingAction $action): RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat membuat lowongan.');
        }

        $validated = $request->validate([
            'department_id' => ['required', 'exists:departments,id'],
            'position_id' => ['nullable', 'exists:positions,id'],
            'title' => ['required', 'string', 'max:255'],
            'job_code' => ['nullable', 'string', 'max:50', 'unique:job_postings,job_code'],
            'employment_type' => ['required', 'string', 'in:permanent,contract,probation,intern'],
            'slots' => ['required', 'integer', 'min:1', 'max:100'],
            'min_salary' => ['nullable', 'numeric', 'min:0'],
            'max_salary' => ['nullable', 'numeric', 'min:0'],
            'requirements' => ['required', 'string', 'max:5000'],
            'job_description' => ['required', 'string', 'max:5000'],
            'status' => ['nullable', 'string', 'in:draft,published,closed'],
        ]);

        $company = $user->employee?->company ?? Company::first();
        if (! $company) {
            abort(404, 'Data perusahaan tidak ditemukan.');
        }

        $action->execute($company, $validated);

        return redirect()->route('recruitment.jobs.index')
            ->with('success', 'Lowongan pekerjaan baru berhasil diterbitkan.');
    }

    public function show(JobPosting $job, Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');
        $canManage = $isSuperAdmin || $isHrAdmin;

        $job->load(['department', 'position']);

        $applications = [];
        if ($canManage) {
            $applications = $job->applications()
                ->orderByDesc('created_at')
                ->get()
                ->map(fn (JobApplication $app) => [
                    'id' => $app->id,
                    'uuid' => $app->uuid,
                    'applicant_name' => $app->applicant_name,
                    'email' => $app->email,
                    'phone' => $app->phone,
                    'current_stage' => $app->current_stage->value,
                    'current_stage_label' => $app->current_stage->label(),
                    'current_stage_variant' => $app->current_stage->badgeVariant(),
                    'expected_salary' => $app->expected_salary,
                    'is_converted' => $app->isConverted(),
                    'applied_date' => $app->created_at->format('d M Y'),
                ]);
        }

        return Inertia::render('Recruitment/Jobs/Show', [
            'job' => [
                'id' => $job->id,
                'uuid' => $job->uuid,
                'job_code' => $job->job_code,
                'title' => $job->title,
                'department_name' => $job->department?->name ?? 'Divisi',
                'position_name' => $job->position?->name,
                'employment_type' => $job->employment_type?->label() ?? 'Penuh Waktu',
                'slots' => $job->slots,
                'min_salary' => $job->min_salary,
                'max_salary' => $job->max_salary,
                'requirements' => $job->requirements,
                'job_description' => $job->job_description,
                'status' => $job->status->value,
                'status_label' => $job->status->label(),
                'status_variant' => $job->status->badgeVariant(),
                'published_at' => $job->published_at?->format('d M Y'),
                'is_open' => $job->isOpen(),
            ],
            'applications' => $applications,
            'canManage' => $canManage,
        ]);
    }

    public function updateJobStatus(JobPosting $job, Request $request): RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat mengubah status lowongan.');
        }

        $validated = $request->validate([
            'status' => ['required', 'string', 'in:draft,published,closed'],
        ]);

        $status = JobPostingStatus::from($validated['status']);
        $updateData = ['status' => $status];

        if ($status === JobPostingStatus::PUBLISHED && ! $job->published_at) {
            $updateData['published_at'] = CarbonImmutable::now();
        } elseif ($status === JobPostingStatus::CLOSED) {
            $updateData['closed_at'] = CarbonImmutable::now();
        }

        $job->update($updateData);

        return redirect()->back()
            ->with('success', 'Status lowongan pekerjaan berhasil diubah menjadi: '.$status->label());
    }

    public function apply(JobPosting $job): Response
    {
        if (! $job->isOpen()) {
            abort(404, 'Lowongan pekerjaan ini telah ditutup.');
        }

        $job->load(['department', 'position']);

        return Inertia::render('Recruitment/Jobs/Apply', [
            'job' => [
                'id' => $job->id,
                'uuid' => $job->uuid,
                'title' => $job->title,
                'job_code' => $job->job_code,
                'department_name' => $job->department?->name ?? 'Divisi',
                'employment_type' => $job->employment_type?->label() ?? 'Penuh Waktu',
                'requirements' => $job->requirements,
                'job_description' => $job->job_description,
            ],
        ]);
    }

    public function storeApplication(
        JobPosting $job,
        Request $request,
        SubmitApplicationAction $action
    ): RedirectResponse {
        $validated = $request->validate([
            'applicant_name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'string', 'max:30'],
            'resume_url' => ['nullable', 'url', 'max:500'],
            'expected_salary' => ['nullable', 'numeric', 'min:0'],
        ]);

        $action->execute($job, $validated);

        return redirect()->route('recruitment.jobs.show', $job->uuid)
            ->with('success', 'Lamaran Anda berhasil dikirim. Tim Rekrutmen akan meninjau kualifikasi Anda.');
    }

    public function showApplication(JobApplication $application, Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat melihat berkas pelamar.');
        }

        $application->load(['jobPosting.department', 'jobPosting.position', 'hiredEmployee']);

        return Inertia::render('Recruitment/Applications/Show', [
            'application' => [
                'id' => $application->id,
                'uuid' => $application->uuid,
                'applicant_name' => $application->applicant_name,
                'email' => $application->email,
                'phone' => $application->phone,
                'resume_url' => $application->resume_url,
                'expected_salary' => $application->expected_salary,
                'current_stage' => $application->current_stage->value,
                'current_stage_label' => $application->current_stage->label(),
                'current_stage_variant' => $application->current_stage->badgeVariant(),
                'interview_notes' => $application->interview_notes,
                'rejection_reason' => $application->rejection_reason,
                'applied_date' => $application->created_at->format('d M Y H:i'),
                'is_hired' => $application->isHired(),
                'is_converted' => $application->isConverted(),
                'hired_employee' => $application->hiredEmployee ? [
                    'id' => $application->hiredEmployee->id,
                    'employee_number' => $application->hiredEmployee->employee_number,
                    'full_name' => $application->hiredEmployee->full_name,
                ] : null,
                'job' => [
                    'uuid' => $application->jobPosting->uuid,
                    'title' => $application->jobPosting->title,
                    'job_code' => $application->jobPosting->job_code,
                    'department_name' => $application->jobPosting->department?->name ?? 'Divisi',
                ],
            ],
            'stages' => array_map(fn (ApplicationStage $s) => [
                'value' => $s->value,
                'label' => $s->label(),
            ], ApplicationStage::cases()),
        ]);
    }

    public function updateStage(
        JobApplication $application,
        Request $request,
        UpdateApplicationStageAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat memperbarui tahapan pelamar.');
        }

        $validated = $request->validate([
            'stage' => ['required', 'string', 'in:applied,screening,hr_interview,user_interview,offering,hired,rejected'],
            'interview_notes' => ['nullable', 'string', 'max:5000'],
            'rejection_reason' => ['nullable', 'string', 'max:2000'],
        ]);

        $action->execute(
            $application,
            $validated['stage'],
            $validated['interview_notes'] ?? null,
            $validated['rejection_reason'] ?? null
        );

        return redirect()->back()
            ->with('success', 'Tahapan seleksi kandidat berhasil diperbarui.');
    }

    public function convertToEmployee(
        JobApplication $application,
        Request $request,
        ConvertApplicantToEmployeeAction $action
    ): RedirectResponse {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Hanya HR Administrator yang dapat mengonversi kandidat menjadi karyawan.');
        }

        $validated = $request->validate([
            'national_id' => ['nullable', 'string', 'max:20'],
            'birth_date' => ['nullable', 'date'],
            'gender' => ['nullable', 'string', 'in:male,female'],
        ]);

        $newEmployee = $action->execute($application, $validated);

        return redirect()->back()
            ->with('success', 'Kandidat '.$newEmployee->full_name.' berhasil dikonversi menjadi Karyawan Baru (NIP: '.$newEmployee->employee_number.').');
    }
}
