<?php

declare(strict_types=1);

namespace App\Domain\Overtime\Actions;

use App\Domain\Overtime\Enums\BulkOvertimeStatus;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Models\BulkOvertimeOrder;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CancelBulkOvertimeOrderAction
{
    public function execute(BulkOvertimeOrder $order): BulkOvertimeOrder
    {
        if ($order->status === BulkOvertimeStatus::CANCELLED) {
            throw ValidationException::withMessages([
                'status' => 'Surat Perintah Lembur ini sudah dibatalkan sebelumnya.',
            ]);
        }

        return DB::transaction(function () use ($order) {
            // Batalkan semua overtimes individual terkait
            $order->overtimes()->update([
                'status' => OvertimeStatus::CANCELLED,
            ]);

            // Jika terhubung proyek, kurangi used_hours dan used_amount
            if ($order->project_id && $order->project) {
                $order->project->decrement('used_hours', min($order->project->used_hours, $order->total_hours));
                $order->project->decrement('used_amount', min($order->project->used_amount, $order->total_estimated_cost));
            }

            $order->update([
                'status' => BulkOvertimeStatus::CANCELLED,
            ]);

            return $order->fresh();
        });
    }
}
