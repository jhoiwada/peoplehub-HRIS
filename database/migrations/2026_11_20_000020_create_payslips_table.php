<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payslips', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('payroll_period_id')->constrained('payroll_periods')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->decimal('basic_salary', 14, 2);
            $table->decimal('fixed_allowance', 14, 2)->default(0);
            $table->decimal('variable_allowances', 14, 2)->default(0);
            $table->decimal('overtime_amount', 14, 2)->default(0);
            $table->decimal('gross_income', 14, 2);
            $table->decimal('bpjs_health_company', 14, 2)->default(0);
            $table->decimal('bpjs_jkk_company', 14, 2)->default(0);
            $table->decimal('bpjs_jkm_company', 14, 2)->default(0);
            $table->decimal('bpjs_jht_company', 14, 2)->default(0);
            $table->decimal('bpjs_jp_company', 14, 2)->default(0);
            $table->decimal('bpjs_health_employee', 14, 2)->default(0);
            $table->decimal('bpjs_jht_employee', 14, 2)->default(0);
            $table->decimal('bpjs_jp_employee', 14, 2)->default(0);
            $table->string('ptkp_status', 10)->default('TK/0');
            $table->string('ter_category', 5)->default('A');
            $table->decimal('ter_rate', 5, 2)->default(0);
            $table->decimal('pph21_amount', 14, 2)->default(0);
            $table->decimal('other_deductions', 14, 2)->default(0);
            $table->decimal('total_deductions', 14, 2)->default(0);
            $table->decimal('take_home_pay', 14, 2);
            $table->string('status')->default('draft'); // draft, published
            $table->timestamps();

            $table->unique(['payroll_period_id', 'employee_id']);
            $table->index(['employee_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payslips');
    }
};
