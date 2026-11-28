<?php

declare(strict_types=1);

namespace App\Domain\Announcement\Actions;

use App\Domain\Announcement\Models\Announcement;
use App\Domain\Announcement\Models\AnnouncementRead;
use App\Models\User;
use Carbon\CarbonImmutable;

class MarkAnnouncementReadAction
{
    public function execute(Announcement $announcement, User $user): AnnouncementRead
    {
        return AnnouncementRead::firstOrCreate(
            [
                'announcement_id' => $announcement->id,
                'user_id' => $user->id,
            ],
            [
                'read_at' => CarbonImmutable::now(),
            ]
        );
    }
}
