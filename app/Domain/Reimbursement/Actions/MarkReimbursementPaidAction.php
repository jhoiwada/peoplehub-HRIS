<?php

declare(strict_types=1);

namespace App\Domain\Reimbursement\Actions;

use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class MarkReimbursementPaidAction
{
    public function execute(ReimbursementRequest $request, User $financeUser): ReimbursementRequest
    {
        if ($request->status !== ReimbursementStatus::APPROVED) {
            throw ValidationException::withMessages([
                'status' => 'Hanya klaim yang berstatus disetujui (Approved) yang dapat ditandai telah dicairkan.',
            ]);
        }

        $request->update([
            'status' => ReimbursementStatus::PAID,
            'paid_at' => now(),
        ]);

        return $request->fresh(['employee', 'type']);
    }
}
