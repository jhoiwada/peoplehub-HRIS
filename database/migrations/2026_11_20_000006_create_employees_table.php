<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('employees', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->foreignId('department_id')->constrained('departments')->cascadeOnDelete();
            $table->foreignId('position_id')->constrained('positions')->cascadeOnDelete();
            $table->foreignId('manager_id')->nullable()->constrained('employees')->nullOnDelete();

            $table->string('employee_number'); // NIK Internal
            $table->string('full_name');
            $table->string('nickname')->nullable();
            $table->string('email_work')->nullable();
            $table->string('email_personal')->nullable();
            $table->string('phone')->nullable();
            $table->string('gender')->default('male');
            $table->string('birth_place')->nullable();
            $table->date('birth_date');
            $table->string('religion')->nullable();
            $table->string('marital_status')->nullable();

            // Sensitive data (encrypted + blind index)
            $table->text('national_id'); // NIK KTP (encrypted)
            $table->char('national_id_hash', 64); // blind index HMAC
            $table->text('tax_id')->nullable(); // NPWP (encrypted)
            $table->char('tax_id_hash', 64)->nullable(); // blind index HMAC
            $table->string('ptkp_status')->default('TK/0');
            $table->text('bpjs_health_no')->nullable(); // encrypted
            $table->text('bpjs_employment_no')->nullable(); // encrypted

            // Address & Banking
            $table->text('address_ktp')->nullable();
            $table->text('address_domicile')->nullable();
            $table->string('bank_name')->nullable();
            $table->text('bank_account_no')->nullable(); // encrypted
            $table->string('bank_account_name')->nullable();

            // Employment terms
            $table->string('employment_status')->default('permanent');
            $table->date('join_date');
            $table->date('contract_start')->nullable();
            $table->date('contract_end')->nullable();
            $table->date('resign_date')->nullable();
            $table->string('status')->default('active');
            $table->string('photo_path')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->unique(['company_id', 'employee_number']);
            $table->unique(['company_id', 'national_id_hash']);
            $table->index(['company_id', 'status']);
            $table->index(['department_id']);
            $table->index(['manager_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('employees');
    }
};
