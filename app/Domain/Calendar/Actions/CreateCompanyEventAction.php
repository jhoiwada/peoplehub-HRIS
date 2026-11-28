<?php

namespace App\Domain\Calendar\Actions;

use App\Domain\Audit\Actions\RecordAuditAction;
use App\Domain\Calendar\Enums\EventCategory;
use App\Domain\Calendar\Models\CompanyEvent;
use App\Models\User;
use Carbon\CarbonImmutable;

class CreateCompanyEventAction
{
    public function __construct(
        protected RecordAuditAction $auditRecorder
    ) {}

    public function execute(
        int $companyId,
        string $title,
        EventCategory $category,
        string $startTime,
        string $endTime,
        bool $isAllDay = false,
        ?string $location = null,
        ?string $description = null,
        ?User $organizer = null,
        ?int $departmentId = null
    ): CompanyEvent {
        $event = CompanyEvent::create([
            'company_id' => $companyId,
            'title' => $title,
            'category' => $category,
            'start_time' => CarbonImmutable::parse($startTime),
            'end_time' => CarbonImmutable::parse($endTime),
            'is_all_day' => $isAllDay,
            'location' => $location,
            'description' => $description,
            'organizer_id' => $organizer?->id,
            'department_id' => $departmentId,
        ]);

        $this->auditRecorder->execute(
            logName: 'system',
            description: "Membuat agenda acara perusahaan baru: {$title}",
            event: 'created',
            subject: $event,
            causer: $organizer,
            properties: [
                'title' => $title,
                'category' => $category->value,
                'start_time' => $startTime,
                'end_time' => $endTime,
                'location' => $location,
            ],
            severity: 'info'
        );

        return $event;
    }
}
