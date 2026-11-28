<?php

declare(strict_types=1);

namespace App\Domain\Reimbursement\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Domain\Reimbursement\Models\ReimbursementType;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SubmitReimbursementRequestAction
{
    public function execute(
        Employee $employee,
        int $typeId,
        string $claimDate,
        float $amount,
        string $description,
        ?UploadedFile $receipt = null
    ): ReimbursementRequest {
        $type = ReimbursementType::where('id', $typeId)
            ->where('company_id', $employee->company_id)
            ->where('is_active', true)
            ->firstOrFail();

        if ($type->max_amount_per_claim && $amount > (float) $type->max_amount_per_claim) {
            $formattedMax = number_format((float) $type->max_amount_per_claim, 0, ',', '.');
            throw ValidationException::withMessages([
                'amount' => 'Nominal pengajuan (Rp '.number_format($amount, 0, ',', '.').") melebihi batas maksimal kategori {$type->name} (Rp {$formattedMax}).",
            ]);
        }

        if ($type->requires_receipt && ! $receipt) {
            throw ValidationException::withMessages([
                'receipt' => 'Kategori klaim ini mewajibkan bukti struk/nota pembayaran.',
            ]);
        }

        $receiptPath = null;
        $receiptOriginalName = null;

        if ($receipt) {
            $receiptOriginalName = $receipt->getClientOriginalName();
            $receiptPath = $receipt->store('reimbursements', 'public');
        }

        return ReimbursementRequest::create([
            'uuid' => (string) Str::uuid(),
            'employee_id' => $employee->id,
            'reimbursement_type_id' => $type->id,
            'claim_date' => $claimDate,
            'amount' => $amount,
            'description' => $description,
            'receipt_path' => $receiptPath,
            'receipt_original_name' => $receiptOriginalName,
            'status' => ReimbursementStatus::PENDING,
        ]);
    }
}
