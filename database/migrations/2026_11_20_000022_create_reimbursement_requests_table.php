<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reimbursement_requests', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('reimbursement_type_id')->constrained('reimbursement_types')->cascadeOnDelete();
            $table->date('claim_date');
            $table->decimal('amount', 14, 2);
            $table->text('description');
            $table->string('receipt_path')->nullable();
            $table->string('receipt_original_name')->nullable();
            $table->string('status')->default('pending'); // pending, approved_by_manager, approved, rejected, paid
            $table->text('rejection_reason')->nullable();
            $table->foreignId('approved_by_manager_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_by_manager_at')->nullable();
            $table->foreignId('approved_by_finance_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_by_finance_at')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['employee_id', 'status']);
            $table->index(['reimbursement_type_id', 'claim_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reimbursement_requests');
    }
};
