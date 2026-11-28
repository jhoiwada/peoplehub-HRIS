<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('disciplinary_warnings', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('issuer_id')->constrained('users')->cascadeOnDelete();

            $table->string('warning_letter_number')->unique();
            $table->string('warning_level'); // verbal_warning, sp_1, sp_2, sp_3
            $table->string('violation_category'); // attendance, conduct, performance, compliance, other
            $table->date('incident_date');
            $table->date('issued_date');
            $table->date('valid_until');
            $table->string('subject');
            $table->text('description');
            $table->text('improvement_plan')->nullable();

            $table->string('status')->default('active'); // active, expired, revoked
            $table->timestampTz('acknowledged_at')->nullable();
            $table->text('employee_notes')->nullable();

            $table->timestampTz('revoked_at')->nullable();
            $table->text('revocation_reason')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('disciplinary_warnings');
    }
};
