<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_postings', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('department_id')->constrained('departments')->cascadeOnDelete();
            $table->foreignId('position_id')->nullable()->constrained('positions')->nullOnDelete();

            $table->string('job_code')->unique();
            $table->string('title');
            $table->string('employment_type')->default('permanent'); // permanent, contract, probation, internship
            $table->unsignedInteger('slots')->default(1);
            $table->decimal('min_salary', 14, 2)->nullable();
            $table->decimal('max_salary', 14, 2)->nullable();
            $table->text('requirements');
            $table->text('job_description');
            $table->string('status')->default('published'); // draft, published, closed
            $table->timestampTz('published_at')->nullable();
            $table->timestampTz('closed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('job_applications', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('job_posting_id')->constrained('job_postings')->cascadeOnDelete();

            $table->string('applicant_name');
            $table->string('email');
            $table->string('phone');
            $table->string('resume_url')->nullable();
            $table->decimal('expected_salary', 14, 2)->nullable();
            $table->string('current_stage')->default('applied'); // applied, screening, hr_interview, user_interview, offering, hired, rejected
            $table->text('interview_notes')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->foreignId('hired_employee_id')->nullable()->constrained('employees')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_applications');
        Schema::dropIfExists('job_postings');
    }
};
