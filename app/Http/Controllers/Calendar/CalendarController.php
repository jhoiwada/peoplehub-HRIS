<?php

namespace App\Http\Controllers\Calendar;

use App\Domain\Calendar\Actions\CreateCompanyEventAction;
use App\Domain\Calendar\Actions\GetCalendarFeedAction;
use App\Domain\Calendar\Actions\SeedNationalHolidaysAction;
use App\Domain\Calendar\Enums\EventCategory;
use App\Domain\Calendar\Enums\HolidayType;
use App\Domain\Calendar\Models\CompanyEvent;
use App\Domain\Calendar\Models\CompanyHoliday;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Http\Controllers\Controller;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function index(
        Request $request,
        GetCalendarFeedAction $feedAction,
        SeedNationalHolidaysAction $seeder
    ): Response {
        $user = $request->user();
        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $year = (int) $request->input('year', now()->year);
        $month = (int) $request->input('month', now()->month);

        if ($month < 1 || $month > 12) {
            $month = now()->month;
        }

        // Auto-seed standard Indonesian holidays for this year if not present
        $yearStart = "{$year}-01-01";
        $yearEnd = "{$year}-12-31";
        if (CompanyHoliday::whereBetween('holiday_date', [$yearStart, $yearEnd])->count() === 0) {
            $seeder->execute($companyId, $year);
        }

        $currentMonth = CarbonImmutable::createFromDate($year, $month, 1);
        $startDate = $currentMonth->startOfMonth();
        $endDate = $currentMonth->endOfMonth();

        $selectedCategories = $request->input('categories', []);
        if (is_string($selectedCategories)) {
            $selectedCategories = explode(',', $selectedCategories);
        }

        $departmentId = $request->input('department_id') ? (int) $request->input('department_id') : null;

        $events = $feedAction->execute(
            startDate: $startDate,
            endDate: $endDate,
            companyId: $companyId,
            categories: $selectedCategories,
            departmentId: $departmentId
        );

        // Calculate Month Summary Metrics
        $allMonthEvents = $feedAction->execute(
            startDate: $startDate,
            endDate: $endDate,
            companyId: $companyId,
            categories: [], // include all for metrics
            departmentId: $departmentId
        );

        $metrics = [
            'total_events' => count($allMonthEvents),
            'holiday_count' => count(array_filter($allMonthEvents, fn ($e) => in_array($e['category'], ['national_holiday', 'collective_leave', 'company_holiday']))),
            'company_event_count' => count(array_filter($allMonthEvents, fn ($e) => $e['category'] === 'company_event')),
            'leave_count' => count(array_filter($allMonthEvents, fn ($e) => $e['category'] === 'leave')),
            'birthday_count' => count(array_filter($allMonthEvents, fn ($e) => $e['category'] === 'birthday')),
        ];

        $departments = Department::select('id', 'name', 'code')->orderBy('name')->get();

        $eventCategoryOptions = array_map(fn ($case) => [
            'value' => $case->value,
            'label' => $case->label(),
            'color' => $case->color(),
        ], EventCategory::cases());

        $holidayTypeOptions = array_map(fn ($case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], HolidayType::cases());

        $canManage = $user->hasAnyRole(['super_admin', 'hr_admin']);

        return Inertia::render('Calendar/Index', [
            'events' => $events,
            'metrics' => $metrics,
            'currentMonth' => [
                'year' => $year,
                'month' => $month,
                'monthName' => $currentMonth->translatedFormat('F Y'),
                'daysInMonth' => $currentMonth->daysInMonth,
                'startDayOfWeek' => $currentMonth->dayOfWeekIso, // 1 (Mon) to 7 (Sun)
            ],
            'filters' => [
                'year' => $year,
                'month' => $month,
                'categories' => $selectedCategories,
                'department_id' => $departmentId,
            ],
            'options' => [
                'departments' => $departments,
                'event_categories' => $eventCategoryOptions,
                'holiday_types' => $holidayTypeOptions,
            ],
            'canManage' => $canManage,
        ]);
    }

    public function store(Request $request, CreateCompanyEventAction $action): RedirectResponse
    {
        $user = $request->user();
        if (! $user->hasAnyRole(['super_admin', 'hr_admin'])) {
            abort(403, 'Akses ditolak. Hanya HR Administrator yang berhak membuat agenda acara.');
        }

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string|in:meeting,celebration,training,outing,deadline,general',
            'start_time' => 'required|date',
            'end_time' => 'required|date|after_or_equal:start_time',
            'is_all_day' => 'boolean',
            'location' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'department_id' => 'nullable|exists:departments,id',
        ]);

        $companyId = $user->employee?->company_id ?? Company::first()?->id ?? 1;

        $action->execute(
            companyId: $companyId,
            title: $validated['title'],
            category: EventCategory::from($validated['category']),
            startTime: $validated['start_time'],
            endTime: $validated['end_time'],
            isAllDay: (bool) ($validated['is_all_day'] ?? false),
            location: $validated['location'] ?? null,
            description: $validated['description'] ?? null,
            organizer: $user,
            departmentId: $validated['department_id'] ? (int) $validated['department_id'] : null
        );

        return back()->with('success', 'Agenda acara perusahaan berhasil dijadwalkan.');
    }

    public function destroy(Request $request, CompanyEvent $event): RedirectResponse
    {
        $user = $request->user();
        if (! $user->hasAnyRole(['super_admin', 'hr_admin'])) {
            abort(403, 'Akses ditolak.');
        }

        $event->delete();

        return back()->with('success', 'Agenda acara perusahaan berhasil dibatalkan.');
    }
}
