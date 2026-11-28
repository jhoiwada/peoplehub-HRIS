<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('toil_balances', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('employee_id')->unique()->constrained('employees')->cascadeOnDelete();
            $table->decimal('balance_hours', 8, 2)->default(0);
            $table->decimal('total_earned_hours', 8, 2)->default(0);
            $table->decimal('total_used_hours', 8, 2)->default(0);
            $table->decimal('total_expired_hours', 8, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('toil_requests', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->date('date');
            $table->string('duration_type')->default('full_day'); // full_day, half_day, custom_hours
            $table->decimal('hours_requested', 6, 2);
            $table->time('start_time')->nullable();
            $table->time('end_time')->nullable();
            $table->text('reason');
            $table->string('status')->default('pending'); // pending, approved, rejected, cancelled
            $table->text('rejection_reason')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['employee_id', 'status']);
            $table->index(['date']);
        });

        Schema::create('toil_ledgers', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('overtime_id')->nullable()->constrained('overtimes')->nullOnDelete();
            $table->foreignId('toil_request_id')->nullable()->constrained('toil_requests')->nullOnDelete();
            $table->string('type'); // credit, debit, expired, adjustment
            $table->decimal('hours', 6, 2);
            $table->decimal('balance_after', 8, 2);
            $table->date('effective_date');
            $table->date('expires_at')->nullable();
            $table->string('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['employee_id', 'type']);
            $table->index(['effective_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('toil_ledgers');
        Schema::dropIfExists('toil_requests');
        Schema::dropIfExists('toil_balances');
    }
};
