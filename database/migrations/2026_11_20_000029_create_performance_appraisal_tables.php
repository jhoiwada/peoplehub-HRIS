<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appraisal_periods', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->string('name');
            $table->date('start_date');
            $table->date('end_date');
            $table->date('due_date');
            $table->string('status')->default('active'); // draft, active, closed
            $table->timestamps();
        });

        Schema::create('performance_appraisals', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('period_id')->constrained('appraisal_periods')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('manager_id')->nullable()->constrained('employees')->nullOnDelete();

            $table->string('status')->default('self_review'); // self_review, manager_review, completed
            $table->decimal('self_score', 5, 2)->nullable();
            $table->decimal('manager_score', 5, 2)->nullable();
            $table->decimal('final_score', 5, 2)->nullable();
            $table->string('final_grade', 2)->nullable(); // A, B, C, D

            $table->text('self_notes')->nullable();
            $table->text('manager_notes')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->unique(['period_id', 'employee_id']);
        });

        Schema::create('appraisal_kpi_items', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('appraisal_id')->constrained('performance_appraisals')->cascadeOnDelete();

            $table->string('title');
            $table->text('description')->nullable();
            $table->unsignedInteger('weight')->default(0); // e.g. 25 (%)
            $table->string('target')->nullable();
            $table->text('achievement')->nullable();
            $table->unsignedTinyInteger('self_rating')->nullable(); // 1 - 5
            $table->unsignedTinyInteger('manager_rating')->nullable(); // 1 - 5
            $table->text('comments')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appraisal_kpi_items');
        Schema::dropIfExists('performance_appraisals');
        Schema::dropIfExists('appraisal_periods');
    }
};
