<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('overtime_projects', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('department_id')->nullable()->constrained('departments')->nullOnDelete();

            $table->string('code')->unique();
            $table->string('name');
            $table->text('description')->nullable();

            $table->decimal('budget_hours', 8, 2);
            $table->decimal('budget_amount', 15, 2)->nullable();
            $table->decimal('used_hours', 8, 2)->default(0);
            $table->decimal('used_amount', 15, 2)->default(0);

            $table->date('start_date');
            $table->date('end_date');
            $table->string('status')->default('active');

            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status']);
        });

        Schema::create('bulk_overtime_orders', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('department_id')->nullable()->constrained('departments')->nullOnDelete();
            $table->foreignId('project_id')->nullable()->constrained('overtime_projects')->nullOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();

            $table->string('order_number')->unique();
            $table->string('title');
            $table->text('reason');

            $table->date('date');
            $table->time('start_time');
            $table->time('end_time');
            $table->unsignedInteger('duration_minutes');
            $table->boolean('is_holiday')->default(false);
            $table->string('compensation_type')->default('paid');
            $table->string('status')->default('published');

            $table->unsignedInteger('total_employees')->default(0);
            $table->decimal('total_hours', 8, 2)->default(0);
            $table->decimal('total_estimated_cost', 15, 2)->default(0);
            $table->text('notes')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status']);
            $table->index('date');
        });

        Schema::create('bulk_overtime_employees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bulk_overtime_order_id')->constrained('bulk_overtime_orders')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('overtime_id')->nullable()->constrained('overtimes')->nullOnDelete();
            $table->string('notes')->nullable();
            $table->string('status')->default('assigned');
            $table->timestamps();

            $table->unique(['bulk_overtime_order_id', 'employee_id']);
        });

        Schema::table('overtimes', function (Blueprint $table) {
            $table->foreignId('bulk_overtime_order_id')->nullable()->constrained('bulk_overtime_orders')->nullOnDelete();
            $table->foreignId('overtime_project_id')->nullable()->constrained('overtime_projects')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('overtimes', function (Blueprint $table) {
            $table->dropForeign(['bulk_overtime_order_id']);
            $table->dropForeign(['overtime_project_id']);
            $table->dropColumn(['bulk_overtime_order_id', 'overtime_project_id']);
        });

        Schema::dropIfExists('bulk_overtime_employees');
        Schema::dropIfExists('bulk_overtime_orders');
        Schema::dropIfExists('overtime_projects');
    }
};
