<?php

declare(strict_types=1);

namespace App\Domain\Reimbursement\Actions;

use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class RejectReimbursementAction
{
    public function execute(ReimbursementRequest $request, User $rejector, string $reason): ReimbursementRequest
    {
        if (in_array($request->status, [ReimbursementStatus::APPROVED, ReimbursementStatus::PAID], true)) {
            throw ValidationException::withMessages([
                'status' => 'Klaim yang telah disetujui atau dicairkan tidak dapat ditolak.',
            ]);
        }

        $request->update([
            'status' => ReimbursementStatus::REJECTED,
            'rejection_reason' => $reason,
        ]);

        return $request->fresh(['employee', 'type']);
    }
}
