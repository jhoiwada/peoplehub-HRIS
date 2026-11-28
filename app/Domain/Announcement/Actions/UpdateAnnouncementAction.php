<?php

declare(strict_types=1);

namespace App\Domain\Announcement\Actions;

use App\Domain\Announcement\Enums\AnnouncementCategory;
use App\Domain\Announcement\Models\Announcement;
use Carbon\CarbonImmutable;

class UpdateAnnouncementAction
{
    public function execute(
        Announcement $announcement,
        string $title,
        string $content,
        AnnouncementCategory|string $category,
        bool $isPinned = false,
        ?int $branchId = null,
        ?int $departmentId = null,
        ?CarbonImmutable $publishedAt = null,
        ?CarbonImmutable $expiresAt = null
    ): Announcement {
        $categoryEnum = is_string($category)
            ? AnnouncementCategory::from($category)
            : $category;

        $announcement->update([
            'branch_id' => $branchId,
            'department_id' => $departmentId,
            'title' => $title,
            'content' => $content,
            'category' => $categoryEnum,
            'is_pinned' => $isPinned,
            'published_at' => $publishedAt ?? $announcement->published_at,
            'expires_at' => $expiresAt,
        ]);

        return $announcement;
    }
}
