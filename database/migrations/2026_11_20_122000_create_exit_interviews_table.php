<?php

declare(strict_types=1);

use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exit_interviews', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('employee_id')->constrained('employees')->cascadeOnDelete();
            $table->foreignId('interviewer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('offboarding_checklist_id')->nullable()->constrained('employee_checklists')->nullOnDelete();

            $table->string('status')->default(ExitInterviewStatus::SCHEDULED->value);
            $table->string('primary_reason')->nullable();
            $table->date('interview_date');
            $table->dateTime('scheduled_at')->nullable();

            $table->string('destination_company')->nullable();
            $table->string('new_position')->nullable();
            $table->decimal('new_salary_increase_pct', 5, 2)->nullable();

            // Rating Kepuasan 1-5 (Likert)
            $table->unsignedTinyInteger('rating_role_clarity')->nullable();
            $table->unsignedTinyInteger('rating_work_environment')->nullable();
            $table->unsignedTinyInteger('rating_direct_supervisor')->nullable();
            $table->unsignedTinyInteger('rating_compensation')->nullable();
            $table->unsignedTinyInteger('rating_career_opportunity')->nullable();
            $table->unsignedTinyInteger('rating_overall_experience')->nullable();

            // Indikator Loyalitas
            $table->boolean('would_recommend')->nullable();
            $table->boolean('willing_to_rejoin')->nullable();

            // Umpan Balik Kualitatif Karyawan (ESS)
            $table->text('reason_details')->nullable();
            $table->text('best_experience')->nullable();
            $table->text('improvement_suggestions')->nullable();

            // Evaluasi & Catatan Wawancara HR
            $table->text('hr_interview_notes')->nullable();
            $table->text('turnover_risk_mitigation')->nullable();
            $table->boolean('is_preventable')->nullable();
            $table->dateTime('completed_at')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status']);
            $table->index(['employee_id', 'status']);
            $table->index('primary_reason');
            $table->index('interview_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exit_interviews');
    }
};
