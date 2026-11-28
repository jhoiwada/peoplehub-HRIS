<?php

declare(strict_types=1);

namespace App\Domain\Announcement\Actions;

use App\Domain\Announcement\Enums\AnnouncementCategory;
use App\Domain\Announcement\Models\Announcement;
use App\Models\User;
use Carbon\CarbonImmutable;

class CreateAnnouncementAction
{
    public function execute(
        User $author,
        string $title,
        string $content,
        AnnouncementCategory|string $category,
        bool $isPinned = false,
        ?int $companyId = null,
        ?int $branchId = null,
        ?int $departmentId = null,
        ?CarbonImmutable $publishedAt = null,
        ?CarbonImmutable $expiresAt = null
    ): Announcement {
        $categoryEnum = is_string($category)
            ? AnnouncementCategory::from($category)
            : $category;

        // Resolve company
        $finalCompanyId = $companyId ?? $author->employee?->company_id ?? 1;

        return Announcement::create([
            'company_id' => $finalCompanyId,
            'branch_id' => $branchId,
            'department_id' => $departmentId,
            'title' => $title,
            'content' => $content,
            'category' => $categoryEnum,
            'is_pinned' => $isPinned,
            'published_at' => $publishedAt ?? CarbonImmutable::now(),
            'expires_at' => $expiresAt,
            'created_by' => $author->id,
        ]);
    }
}
