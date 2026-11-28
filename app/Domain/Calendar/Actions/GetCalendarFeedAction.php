<?php

namespace App\Domain\Calendar\Actions;

use App\Domain\Calendar\Enums\HolidayType;
use App\Domain\Calendar\Models\CompanyEvent;
use App\Domain\Calendar\Models\CompanyHoliday;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Leave\Enums\LeaveRequestStatus;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Models\EmployeeTraining;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

class GetCalendarFeedAction
{
    public function execute(
        CarbonInterface $startDate,
        CarbonInterface $endDate,
        ?int $companyId = null,
        array $categories = [],
        ?int $departmentId = null
    ): array {
        $events = [];

        // Determine if a category should be included
        $includeAll = empty($categories);
        $shouldInclude = fn (string $cat) => $includeAll || in_array($cat, $categories);

        // 1. Hari Libur Nasional & Cuti Bersama
        if ($shouldInclude('national_holiday') || $shouldInclude('collective_leave') || $shouldInclude('company_holiday')) {
            $holidays = CompanyHoliday::query()
                ->when($companyId, fn ($q) => $q->where(fn ($sub) => $sub->where('company_id', $companyId)->orWhereNull('company_id')))
                ->whereBetween('holiday_date', [$startDate->format('Y-m-d'), $endDate->format('Y-m-d')])
                ->get();

            foreach ($holidays as $h) {
                $cat = $h->type instanceof HolidayType ? $h->type->value : (string) $h->type;
                if (! $shouldInclude($cat)) {
                    continue;
                }

                $color = match ($cat) {
                    'collective_leave' => 'amber',
                    'company_holiday' => 'indigo',
                    default => 'red',
                };

                $events[] = [
                    'id' => "holiday-{$h->id}",
                    'uuid' => $h->uuid,
                    'title' => $h->name,
                    'category' => $cat,
                    'category_label' => $h->type instanceof HolidayType ? $h->type->label() : 'Hari Libur',
                    'start' => $h->holiday_date->format('Y-m-d'),
                    'end' => $h->holiday_date->format('Y-m-d'),
                    'is_all_day' => true,
                    'color' => $color,
                    'location' => null,
                    'description' => $h->description,
                    'metadata' => [
                        'type' => 'holiday',
                    ],
                ];
            }
        }

        // 2. Acara & Rapat Perusahaan
        if ($shouldInclude('company_event')) {
            $companyEvents = CompanyEvent::query()
                ->when($companyId, fn ($q) => $q->where('company_id', $companyId))
                ->when($departmentId, fn ($q) => $q->where(fn ($sub) => $sub->where('department_id', $departmentId)->orWhereNull('department_id')))
                ->where('start_time', '<=', $endDate->endOfDay())
                ->where('end_time', '>=', $startDate->startOfDay())
                ->with(['organizer', 'department'])
                ->get();

            foreach ($companyEvents as $ce) {
                $events[] = [
                    'id' => "event-{$ce->id}",
                    'uuid' => $ce->uuid,
                    'title' => $ce->title,
                    'category' => 'company_event',
                    'category_label' => $ce->category?->label() ?? 'Acara Perusahaan',
                    'start' => $ce->start_time->format('Y-m-d H:i:s'),
                    'end' => $ce->end_time->format('Y-m-d H:i:s'),
                    'is_all_day' => (bool) $ce->is_all_day,
                    'color' => $ce->category?->color() ?? 'blue',
                    'location' => $ce->location,
                    'description' => $ce->description,
                    'metadata' => [
                        'type' => 'company_event',
                        'organizer' => $ce->organizer?->name,
                        'department' => $ce->department?->name,
                    ],
                ];
            }
        }

        // 3. Cuti Karyawan yang Disetujui
        if ($shouldInclude('leave')) {
            $leaves = LeaveRequest::query()
                ->where('status', LeaveRequestStatus::APPROVED)
                ->where('start_date', '<=', $endDate->format('Y-m-d'))
                ->where('end_date', '>=', $startDate->format('Y-m-d'))
                ->with(['employee.department', 'leaveType'])
                ->when($departmentId, fn ($q) => $q->whereHas('employee', fn ($emp) => $emp->where('department_id', $departmentId)))
                ->get();

            foreach ($leaves as $l) {
                $empName = $l->employee?->full_name ?? 'Karyawan';
                $leaveName = $l->leaveType?->name ?? 'Cuti';

                $events[] = [
                    'id' => "leave-{$l->id}",
                    'uuid' => $l->uuid,
                    'title' => "{$empName} ({$leaveName})",
                    'category' => 'leave',
                    'category_label' => 'Cuti Karyawan',
                    'start' => $l->start_date->format('Y-m-d'),
                    'end' => $l->end_date->format('Y-m-d'),
                    'is_all_day' => true,
                    'color' => 'emerald',
                    'location' => null,
                    'description' => "Cuti disetujui: {$l->reason}",
                    'metadata' => [
                        'type' => 'leave',
                        'employee_name' => $empName,
                        'leave_type' => $leaveName,
                        'total_days' => $l->total_days,
                    ],
                ];
            }
        }

        // 4. Pelatihan & Sertifikasi Karyawan
        if ($shouldInclude('training')) {
            $trainings = EmployeeTraining::query()
                ->whereIn('status', [TrainingStatus::APPROVED, TrainingStatus::COMPLETED])
                ->where('start_date', '<=', $endDate->format('Y-m-d'))
                ->where('end_date', '>=', $startDate->format('Y-m-d'))
                ->with(['employee.department'])
                ->when($departmentId, fn ($q) => $q->whereHas('employee', fn ($emp) => $emp->where('department_id', $departmentId)))
                ->get();

            foreach ($trainings as $t) {
                $empName = $t->employee?->full_name ?? 'Karyawan';

                $events[] = [
                    'id' => "training-{$t->id}",
                    'uuid' => $t->id,
                    'title' => "Pelatihan: {$t->title} ({$empName})",
                    'category' => 'training',
                    'category_label' => 'Pelatihan Dinas',
                    'start' => $t->start_date->format('Y-m-d'),
                    'end' => $t->end_date->format('Y-m-d'),
                    'is_all_day' => true,
                    'color' => 'orange',
                    'location' => $t->location ?? $t->provider,
                    'description' => "Penyelenggara: {$t->provider}",
                    'metadata' => [
                        'type' => 'training',
                        'employee_name' => $empName,
                        'provider' => $t->provider,
                    ],
                ];
            }
        }

        // 5. Ulang Tahun Karyawan
        if ($shouldInclude('birthday')) {
            $employees = Employee::query()
                ->where('status', EmployeeStatus::ACTIVE)
                ->whereNotNull('birth_date')
                ->when($departmentId, fn ($q) => $q->where('department_id', $departmentId))
                ->get();

            // Calculate birthdays occurring in the target year range
            $targetYear = $startDate->year;

            foreach ($employees as $emp) {
                $birthDate = CarbonImmutable::parse($emp->birth_date);
                $thisYearBirthday = $birthDate->year($targetYear);

                if ($thisYearBirthday->betweenIncluded($startDate->startOfDay(), $endDate->endOfDay())) {
                    $age = $targetYear - $birthDate->year;
                    $events[] = [
                        'id' => "birthday-{$emp->id}",
                        'uuid' => (string) $emp->id,
                        'title' => "🎂 Ultah: {$emp->full_name} ({$age} th)",
                        'category' => 'birthday',
                        'category_label' => 'Ulang Tahun Karyawan',
                        'start' => $thisYearBirthday->format('Y-m-d'),
                        'end' => $thisYearBirthday->format('Y-m-d'),
                        'is_all_day' => true,
                        'color' => 'pink',
                        'location' => null,
                        'description' => "Ulang tahun {$emp->full_name} ke-{$age}",
                        'metadata' => [
                            'type' => 'birthday',
                            'employee_name' => $emp->full_name,
                            'age' => $age,
                        ],
                    ];
                }
            }
        }

        // Sort events chronologically
        usort($events, function ($a, $b) {
            return strcmp($a['start'], $b['start']);
        });

        return $events;
    }
}
