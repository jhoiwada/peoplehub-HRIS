<?php

declare(strict_types=1);

namespace App\Domain\Announcement\Actions;

use App\Domain\Announcement\Models\Announcement;

class DeleteAnnouncementAction
{
    public function execute(Announcement $announcement): bool
    {
        return (bool) $announcement->delete();
    }
}
