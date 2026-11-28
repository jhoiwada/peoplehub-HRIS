<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('business_trips', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->string('sppd_number', 100)->unique()->nullable();
            $table->string('title', 200);
            $table->string('origin', 100);
            $table->string('destination', 100);
            $table->date('departure_date');
            $table->date('return_date');
            $table->integer('total_days')->default(1);
            $table->string('transport_mode', 50)->default('plane');
            $table->text('purpose');
            $table->decimal('per_diem_daily_rate', 12, 2)->default(0);
            $table->decimal('per_diem_total', 12, 2)->default(0);
            $table->decimal('estimated_transport_cost', 12, 2)->default(0);
            $table->decimal('estimated_accommodation_cost', 12, 2)->default(0);
            $table->decimal('estimated_other_cost', 12, 2)->default(0);
            $table->decimal('total_estimated_cost', 12, 2)->default(0);
            $table->decimal('cash_advance_requested', 12, 2)->default(0);
            $table->string('status')->default('pending_manager');
            $table->text('rejection_reason')->nullable();
            $table->foreignId('manager_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('manager_approved_at')->nullable();
            $table->foreignId('finance_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('finance_approved_at')->nullable();
            $table->decimal('actual_cost', 12, 2)->nullable();
            $table->text('settlement_notes')->nullable();
            $table->timestamp('settled_at')->nullable();
            $table->foreignId('settled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['employee_id', 'status']);
            $table->index(['departure_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('business_trips');
    }
};
