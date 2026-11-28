<?php

use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\ApprovalCenterController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\AttendanceCorrectionController;
use App\Http\Controllers\Attendance\ShiftRosterController;
use App\Http\Controllers\Audit\AuditLogController;
use App\Http\Controllers\Calendar\CalendarController;
use App\Http\Controllers\ChecklistController;
use App\Http\Controllers\CompanyAssetController;
use App\Http\Controllers\ContractMonitoringController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DisciplinaryWarningController;
use App\Http\Controllers\EmployeeChangeRequestController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\EmployeeImportController;
use App\Http\Controllers\EmployeeTrainingController;
use App\Http\Controllers\EmploymentLetterController;
use App\Http\Controllers\ExitInterview\ExitInterviewController;
use App\Http\Controllers\Helpdesk\HelpdeskTicketController;
use App\Http\Controllers\HRAnalyticsController;
use App\Http\Controllers\LeaveController;
use App\Http\Controllers\OrganizationController;
use App\Http\Controllers\Overtime\BulkOvertimeController;
use App\Http\Controllers\OvertimeController;
use App\Http\Controllers\PayrollController;
use App\Http\Controllers\PerformanceAppraisalController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RecruitmentController;
use App\Http\Controllers\ReimbursementController;
use App\Http\Controllers\Security\RoleMatrixController;
use App\Http\Controllers\Survey\EmployeeSurveyController;
use App\Http\Controllers\ToilController;
use App\Http\Controllers\Travel\BusinessTripController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => (bool) config('peoplehub.allow_registration', false) && Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/approvals', [ApprovalCenterController::class, 'index'])->name('approvals.index');

    Route::get('/organization/chart', [OrganizationController::class, 'chart'])->name('organization.chart');
    Route::get('/organization/master', [OrganizationController::class, 'masterIndex'])->name('organization.master.index');
    Route::post('/organization/master/branches', [OrganizationController::class, 'storeBranch'])->name('organization.master.branches.store');
    Route::patch('/organization/master/branches/{branch:uuid}', [OrganizationController::class, 'updateBranch'])->name('organization.master.branches.update');
    Route::delete('/organization/master/branches/{branch:uuid}', [OrganizationController::class, 'destroyBranch'])->name('organization.master.branches.destroy');
    Route::post('/organization/master/departments', [OrganizationController::class, 'storeDepartment'])->name('organization.master.departments.store');
    Route::patch('/organization/master/departments/{department:uuid}', [OrganizationController::class, 'updateDepartment'])->name('organization.master.departments.update');
    Route::delete('/organization/master/departments/{department:uuid}', [OrganizationController::class, 'destroyDepartment'])->name('organization.master.departments.destroy');
    Route::post('/organization/master/positions', [OrganizationController::class, 'storePosition'])->name('organization.master.positions.store');
    Route::patch('/organization/master/positions/{position:uuid}', [OrganizationController::class, 'updatePosition'])->name('organization.master.positions.update');
    Route::delete('/organization/master/positions/{position:uuid}', [OrganizationController::class, 'destroyPosition'])->name('organization.master.positions.destroy');

    Route::get('/employees/import', [EmployeeImportController::class, 'index'])->name('employees.import.index');
    Route::get('/employees/import/create', [EmployeeImportController::class, 'create'])->name('employees.import.create');
    Route::post('/employees/import', [EmployeeImportController::class, 'store'])->name('employees.import.store');
    Route::get('/employees/import/template', [EmployeeImportController::class, 'template'])->name('employees.import.template');
    Route::get('/employees/import/{importLog:uuid}', [EmployeeImportController::class, 'show'])->name('employees.import.show');

    Route::resource('employees', EmployeeController::class);
    Route::post('employees/{employee}/reveal-pii', [EmployeeController::class, 'revealPii'])
        ->middleware('throttle:sensitive-pii')
        ->name('employees.reveal-pii');

    Route::get('/attendance', [AttendanceController::class, 'index'])->name('attendance.index');
    Route::post('/attendance/clock-in', [AttendanceController::class, 'clockIn'])
        ->middleware('throttle:attendance-punch')
        ->name('attendance.clock-in');
    Route::post('/attendance/clock-out', [AttendanceController::class, 'clockOut'])
        ->middleware('throttle:attendance-punch')
        ->name('attendance.clock-out');
    Route::get('/attendance/{attendance}/photo/{type}', [AttendanceController::class, 'showPhoto'])->name('attendance.photo');

    Route::get('/attendance/corrections', [AttendanceCorrectionController::class, 'index'])->name('attendance.corrections.index');
    Route::get('/attendance/corrections/create', [AttendanceCorrectionController::class, 'create'])->name('attendance.corrections.create');
    Route::post('/attendance/corrections', [AttendanceCorrectionController::class, 'store'])->name('attendance.corrections.store');
    Route::get('/attendance/corrections/{correction:uuid}', [AttendanceCorrectionController::class, 'show'])->name('attendance.corrections.show');
    Route::post('/attendance/corrections/{correction:uuid}/approve', [AttendanceCorrectionController::class, 'approve'])->name('attendance.corrections.approve');
    Route::post('/attendance/corrections/{correction:uuid}/reject', [AttendanceCorrectionController::class, 'reject'])->name('attendance.corrections.reject');

    Route::get('/attendance/roster', [ShiftRosterController::class, 'index'])->name('attendance.roster.index');
    Route::post('/attendance/roster/assign', [ShiftRosterController::class, 'storeRoster'])->name('attendance.roster.assign');
    Route::post('/attendance/roster/swap', [ShiftRosterController::class, 'storeSwap'])->name('attendance.roster.swap.store');
    Route::post('/attendance/roster/swap/{shiftSwap:uuid}/approve', [ShiftRosterController::class, 'approveSwap'])->name('attendance.roster.swap.approve');
    Route::post('/attendance/roster/swap/{shiftSwap:uuid}/reject', [ShiftRosterController::class, 'rejectSwap'])->name('attendance.roster.swap.reject');
    Route::post('/attendance/shifts', [ShiftRosterController::class, 'storeShift'])->name('attendance.shifts.store');

    Route::resource('leave', LeaveController::class)->only(['index', 'create', 'store', 'show'])->parameters(['leave' => 'leaveRequest:uuid']);
    Route::post('/leave/{leaveRequest:uuid}/approve', [LeaveController::class, 'approve'])->name('leave.approve');
    Route::post('/leave/{leaveRequest:uuid}/reject', [LeaveController::class, 'reject'])->name('leave.reject');

    Route::get('/overtime/toil', [ToilController::class, 'index'])->name('overtime.toil.index');
    Route::post('/overtime/toil/requests', [ToilController::class, 'store'])->name('overtime.toil.store');
    Route::post('/overtime/toil/requests/{toilRequest:uuid}/approve', [ToilController::class, 'approve'])->name('overtime.toil.approve');
    Route::post('/overtime/toil/requests/{toilRequest:uuid}/reject', [ToilController::class, 'reject'])->name('overtime.toil.reject');

    // Bulk Overtime (ATT-08)
    Route::get('/overtime/bulk', [BulkOvertimeController::class, 'index'])->name('overtime.bulk.index');
    Route::get('/overtime/bulk/create', [BulkOvertimeController::class, 'create'])->name('overtime.bulk.create');
    Route::post('/overtime/bulk', [BulkOvertimeController::class, 'store'])->name('overtime.bulk.store');
    Route::get('/overtime/bulk/analytics', [BulkOvertimeController::class, 'analytics'])->name('overtime.bulk.analytics');
    Route::post('/overtime/bulk/projects', [BulkOvertimeController::class, 'storeProject'])->name('overtime.bulk.projects.store');
    Route::get('/overtime/bulk/{bulkOvertimeOrder:uuid}', [BulkOvertimeController::class, 'show'])->name('overtime.bulk.show');
    Route::get('/overtime/bulk/{bulkOvertimeOrder:uuid}/print', [BulkOvertimeController::class, 'print'])->name('overtime.bulk.print');
    Route::post('/overtime/bulk/{bulkOvertimeOrder:uuid}/cancel', [BulkOvertimeController::class, 'cancel'])->name('overtime.bulk.cancel');

    Route::resource('overtime', OvertimeController::class)->only(['index', 'create', 'store', 'show'])->parameters(['overtime' => 'overtime:uuid']);
    Route::post('/overtime/{overtime:uuid}/approve', [OvertimeController::class, 'approve'])->name('overtime.approve');
    Route::post('/overtime/{overtime:uuid}/reject', [OvertimeController::class, 'reject'])->name('overtime.reject');

    Route::resource('payroll', PayrollController::class)->only(['index', 'create', 'store', 'show']);
    Route::post('/payroll/{payroll}/calculate', [PayrollController::class, 'calculate'])->name('payroll.calculate');
    Route::post('/payroll/{payroll}/approve', [PayrollController::class, 'approve'])->name('payroll.approve');
    Route::get('/payslips/{payslip:uuid}', [PayrollController::class, 'payslip'])->name('payroll.payslip');

    Route::resource('reimbursement', ReimbursementController::class)->only(['index', 'create', 'store', 'show'])->parameters(['reimbursement' => 'reimbursement:uuid']);
    Route::post('/reimbursement/{reimbursement:uuid}/approve', [ReimbursementController::class, 'approve'])->name('reimbursement.approve');
    Route::post('/reimbursement/{reimbursement:uuid}/reject', [ReimbursementController::class, 'reject'])->name('reimbursement.reject');

    // Business Trips & SPPD routes
    Route::resource('business-trips', BusinessTripController::class)->only(['index', 'create', 'store', 'show'])->parameters(['business-trips' => 'businessTrip:uuid']);
    Route::get('/business-trips/{businessTrip:uuid}/print', [BusinessTripController::class, 'printSppd'])->name('business-trips.print');
    Route::post('/business-trips/{businessTrip:uuid}/approve-manager', [BusinessTripController::class, 'approveManager'])->name('business-trips.approve-manager');
    Route::post('/business-trips/{businessTrip:uuid}/approve-finance', [BusinessTripController::class, 'approveFinance'])->name('business-trips.approve-finance');
    Route::post('/business-trips/{businessTrip:uuid}/reject', [BusinessTripController::class, 'reject'])->name('business-trips.reject');
    Route::post('/business-trips/{businessTrip:uuid}/settle', [BusinessTripController::class, 'settle'])->name('business-trips.settle');
    Route::post('/reimbursement/{reimbursement:uuid}/mark-paid', [ReimbursementController::class, 'markPaid'])->name('reimbursement.mark-paid');

    Route::resource('announcements', AnnouncementController::class)->parameters(['announcements' => 'announcement:uuid']);

    Route::get('/employment-letters', [EmploymentLetterController::class, 'index'])->name('employment-letters.index');
    Route::get('/employment-letters/create', [EmploymentLetterController::class, 'create'])->name('employment-letters.create');
    Route::post('/employment-letters', [EmploymentLetterController::class, 'store'])->name('employment-letters.store');
    Route::get('/employment-letters/{employmentLetter:uuid}', [EmploymentLetterController::class, 'show'])->name('employment-letters.show');
    Route::post('/employment-letters/{employmentLetter:uuid}/approve', [EmploymentLetterController::class, 'approve'])->name('employment-letters.approve');
    Route::post('/employment-letters/{employmentLetter:uuid}/reject', [EmploymentLetterController::class, 'reject'])->name('employment-letters.reject');
    Route::get('/employment-letters/{employmentLetter:uuid}/print', [EmploymentLetterController::class, 'print'])->name('employment-letters.print');

    Route::get('/checklists', [ChecklistController::class, 'index'])->name('checklists.index');
    Route::get('/checklists/create', [ChecklistController::class, 'create'])->name('checklists.create');
    Route::post('/checklists', [ChecklistController::class, 'store'])->name('checklists.store');
    Route::get('/checklists/{checklist:uuid}', [ChecklistController::class, 'show'])->name('checklists.show');
    Route::post('/checklists/tasks/{task:uuid}', [ChecklistController::class, 'updateTask'])->name('checklists.tasks.update');

    Route::get('/profile/change-requests', [EmployeeChangeRequestController::class, 'index'])->name('profile.change-requests.index');
    Route::get('/profile/change-requests/create', [EmployeeChangeRequestController::class, 'create'])->name('profile.change-requests.create');
    Route::post('/profile/change-requests', [EmployeeChangeRequestController::class, 'store'])->name('profile.change-requests.store');
    Route::get('/profile/change-requests/{changeRequest:uuid}', [EmployeeChangeRequestController::class, 'show'])->name('profile.change-requests.show');
    Route::post('/profile/change-requests/{changeRequest:uuid}/approve', [EmployeeChangeRequestController::class, 'approve'])->name('profile.change-requests.approve');
    Route::post('/profile/change-requests/{changeRequest:uuid}/reject', [EmployeeChangeRequestController::class, 'reject'])->name('profile.change-requests.reject');

    Route::get('/analytics', [HRAnalyticsController::class, 'index'])->name('analytics.index');
    Route::get('/analytics/export', [HRAnalyticsController::class, 'export'])->name('analytics.export');

    Route::get('/performance', [PerformanceAppraisalController::class, 'index'])->name('performance.index');
    Route::get('/performance/create', [PerformanceAppraisalController::class, 'create'])->name('performance.create');
    Route::post('/performance', [PerformanceAppraisalController::class, 'store'])->name('performance.store');
    Route::get('/performance/{performanceAppraisal:uuid}', [PerformanceAppraisalController::class, 'show'])->name('performance.show');
    Route::post('/performance/{performanceAppraisal:uuid}/self', [PerformanceAppraisalController::class, 'submitSelf'])->name('performance.self');
    Route::post('/performance/{performanceAppraisal:uuid}/review', [PerformanceAppraisalController::class, 'submitReview'])->name('performance.review');

    Route::get('/trainings', [EmployeeTrainingController::class, 'index'])->name('trainings.index');
    Route::get('/trainings/create', [EmployeeTrainingController::class, 'create'])->name('trainings.create');
    Route::post('/trainings', [EmployeeTrainingController::class, 'store'])->name('trainings.store');
    Route::get('/trainings/{training:uuid}', [EmployeeTrainingController::class, 'show'])->name('trainings.show');
    Route::post('/trainings/{training:uuid}/approve', [EmployeeTrainingController::class, 'approve'])->name('trainings.approve');
    Route::post('/trainings/{training:uuid}/reject', [EmployeeTrainingController::class, 'reject'])->name('trainings.reject');
    Route::post('/trainings/{training:uuid}/complete', [EmployeeTrainingController::class, 'complete'])->name('trainings.complete');

    Route::get('/assets', [CompanyAssetController::class, 'index'])->name('assets.index');
    Route::get('/assets/create', [CompanyAssetController::class, 'create'])->name('assets.create');
    Route::post('/assets', [CompanyAssetController::class, 'store'])->name('assets.store');
    Route::get('/assets/{asset:uuid}', [CompanyAssetController::class, 'show'])->name('assets.show');
    Route::post('/assets/{asset:uuid}/assign', [CompanyAssetController::class, 'assign'])->name('assets.assign');
    Route::post('/assets/{asset:uuid}/return', [CompanyAssetController::class, 'returnAsset'])->name('assets.return');

    Route::get('/discipline', [DisciplinaryWarningController::class, 'index'])->name('discipline.index');
    Route::get('/discipline/create', [DisciplinaryWarningController::class, 'create'])->name('discipline.create');
    Route::post('/discipline', [DisciplinaryWarningController::class, 'store'])->name('discipline.store');
    Route::get('/discipline/{warning:uuid}', [DisciplinaryWarningController::class, 'show'])->name('discipline.show');
    Route::get('/discipline/{warning:uuid}/print', [DisciplinaryWarningController::class, 'print'])->name('discipline.print');
    Route::post('/discipline/{warning:uuid}/acknowledge', [DisciplinaryWarningController::class, 'acknowledge'])->name('discipline.acknowledge');
    Route::post('/discipline/{warning:uuid}/revoke', [DisciplinaryWarningController::class, 'revoke'])->name('discipline.revoke');

    Route::get('/recruitment/jobs', [RecruitmentController::class, 'index'])->name('recruitment.jobs.index');
    Route::get('/recruitment/jobs/create', [RecruitmentController::class, 'create'])->name('recruitment.jobs.create');
    Route::post('/recruitment/jobs', [RecruitmentController::class, 'store'])->name('recruitment.jobs.store');
    Route::get('/recruitment/jobs/{job:uuid}', [RecruitmentController::class, 'show'])->name('recruitment.jobs.show');
    Route::post('/recruitment/jobs/{job:uuid}/status', [RecruitmentController::class, 'updateJobStatus'])->name('recruitment.jobs.status');
    Route::get('/recruitment/jobs/{job:uuid}/apply', [RecruitmentController::class, 'apply'])->name('recruitment.jobs.apply');
    Route::post('/recruitment/jobs/{job:uuid}/apply', [RecruitmentController::class, 'storeApplication'])->name('recruitment.applications.store');
    Route::get('/recruitment/applications/{application:uuid}', [RecruitmentController::class, 'showApplication'])->name('recruitment.applications.show');
    Route::post('/recruitment/applications/{application:uuid}/stage', [RecruitmentController::class, 'updateStage'])->name('recruitment.applications.stage');
    Route::post('/recruitment/applications/{application:uuid}/convert', [RecruitmentController::class, 'convertToEmployee'])->name('recruitment.applications.convert');

    Route::get('/contracts', [ContractMonitoringController::class, 'index'])->name('contracts.index');
    Route::get('/contracts/create', [ContractMonitoringController::class, 'create'])->name('contracts.create');
    Route::post('/contracts', [ContractMonitoringController::class, 'store'])->name('contracts.store');
    Route::get('/contracts/{contract:uuid}', [ContractMonitoringController::class, 'show'])->name('contracts.show');
    Route::post('/contracts/{contract:uuid}/extend', [ContractMonitoringController::class, 'extend'])->name('contracts.extend');
    Route::post('/contracts/{contract:uuid}/promote', [ContractMonitoringController::class, 'promote'])->name('contracts.promote');
    Route::post('/contracts/{contract:uuid}/terminate', [ContractMonitoringController::class, 'terminate'])->name('contracts.terminate');

    Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('audit.index');
    Route::get('/audit-logs/export/csv', [AuditLogController::class, 'export'])->name('audit.export');
    Route::get('/audit-logs/{id}', [AuditLogController::class, 'show'])->name('audit.show');

    Route::get('/calendar', [CalendarController::class, 'index'])->name('calendar.index');
    Route::post('/calendar/events', [CalendarController::class, 'store'])->name('calendar.events.store');
    Route::delete('/calendar/events/{event:uuid}', [CalendarController::class, 'destroy'])->name('calendar.events.destroy');

    Route::get('/helpdesk', [HelpdeskTicketController::class, 'index'])->name('helpdesk.index');
    Route::get('/helpdesk/create', [HelpdeskTicketController::class, 'create'])->name('helpdesk.create');
    Route::post('/helpdesk', [HelpdeskTicketController::class, 'store'])->name('helpdesk.store');
    Route::get('/helpdesk/{ticket:uuid}', [HelpdeskTicketController::class, 'show'])->name('helpdesk.show');
    Route::post('/helpdesk/{ticket:uuid}/assign', [HelpdeskTicketController::class, 'assign'])->name('helpdesk.assign');
    Route::post('/helpdesk/{ticket:uuid}/message', [HelpdeskTicketController::class, 'message'])->name('helpdesk.message');
    Route::post('/helpdesk/{ticket:uuid}/resolve', [HelpdeskTicketController::class, 'resolve'])->name('helpdesk.resolve');
    Route::post('/helpdesk/{ticket:uuid}/close', [HelpdeskTicketController::class, 'close'])->name('helpdesk.close');

    Route::get('/surveys', [EmployeeSurveyController::class, 'index'])->name('surveys.index');
    Route::get('/surveys/create', [EmployeeSurveyController::class, 'create'])->name('surveys.create');
    Route::post('/surveys', [EmployeeSurveyController::class, 'store'])->name('surveys.store');
    Route::get('/surveys/{survey:uuid}/take', [EmployeeSurveyController::class, 'take'])->name('surveys.take');
    Route::post('/surveys/{survey:uuid}/submit', [EmployeeSurveyController::class, 'submit'])->name('surveys.submit');
    Route::get('/surveys/{survey:uuid}/analytics', [EmployeeSurveyController::class, 'analytics'])->name('surveys.analytics');
    Route::post('/surveys/{survey:uuid}/publish', [EmployeeSurveyController::class, 'publish'])->name('surveys.publish');
    Route::post('/surveys/{survey:uuid}/close', [EmployeeSurveyController::class, 'close'])->name('surveys.close');

    Route::get('/exit-interviews', [ExitInterviewController::class, 'index'])->name('exit-interviews.index');
    Route::get('/exit-interviews/create', [ExitInterviewController::class, 'create'])->name('exit-interviews.create');
    Route::post('/exit-interviews', [ExitInterviewController::class, 'store'])->name('exit-interviews.store');
    Route::get('/exit-interviews/analytics', [ExitInterviewController::class, 'analytics'])->name('exit-interviews.analytics');
    Route::get('/exit-interviews/{exitInterview:uuid}', [ExitInterviewController::class, 'show'])->name('exit-interviews.show');
    Route::get('/exit-interviews/{exitInterview:uuid}/fill', [ExitInterviewController::class, 'fill'])->name('exit-interviews.fill');
    Route::post('/exit-interviews/{exitInterview:uuid}/submit', [ExitInterviewController::class, 'submitSurvey'])->name('exit-interviews.submit');
    Route::post('/exit-interviews/{exitInterview:uuid}/complete', [ExitInterviewController::class, 'complete'])->name('exit-interviews.complete');

    Route::get('/security/roles', [RoleMatrixController::class, 'index'])->name('security.roles.index');
    Route::patch('/security/roles/users/{user}', [RoleMatrixController::class, 'updateUserRole'])->name('security.roles.users.update');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile/sessions/other', [ProfileController::class, 'destroyOtherSessions'])->name('profile.sessions.destroy-other');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
