<?php

declare(strict_types=1);

namespace App\Domain\Employee\Models;

use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\WorkSchedule;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Support\BlindIndex;
use App\Domain\Leave\Models\LeaveBalance;
use App\Domain\Leave\Models\LeaveLedger;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Payroll\Models\EmployeeSalary;
use App\Domain\Payroll\Models\Payslip;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Models\User;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use HasFactory, HasUuids, SoftDeletes;

    protected $hidden = [
        'national_id',
        'national_id_hash',
        'tax_id',
        'tax_id_hash',
        'bank_account_no',
        'bpjs_health_no',
        'bpjs_employment_no',
    ];

    protected $fillable = [
        'company_id',
        'branch_id',
        'department_id',
        'position_id',
        'manager_id',
        'employee_number',
        'full_name',
        'nickname',
        'email_work',
        'email_personal',
        'phone',
        'gender',
        'birth_place',
        'birth_date',
        'religion',
        'marital_status',
        'national_id',
        'national_id_hash',
        'tax_id',
        'tax_id_hash',
        'ptkp_status',
        'bpjs_health_no',
        'bpjs_employment_no',
        'address_ktp',
        'address_domicile',
        'bank_name',
        'bank_account_no',
        'bank_account_name',
        'employment_status',
        'join_date',
        'contract_start',
        'contract_end',
        'resign_date',
        'status',
        'photo_path',
    ];

    protected function casts(): array
    {
        return [
            'birth_date' => 'date',
            'join_date' => 'date',
            'contract_start' => 'date',
            'contract_end' => 'date',
            'resign_date' => 'date',
            'gender' => Gender::class,
            'employment_status' => EmploymentStatus::class,
            'status' => EmployeeStatus::class,
            'national_id' => 'encrypted',
            'tax_id' => 'encrypted',
            'bank_account_no' => 'encrypted',
            'bpjs_health_no' => 'encrypted',
            'bpjs_employment_no' => 'encrypted',
        ];
    }

    public function uniqueIds(): array
    {
        return ['uuid'];
    }

    protected static function booted(): void
    {
        static::saving(function (Employee $employee) {
            if ($employee->isDirty('national_id')) {
                $employee->national_id_hash = BlindIndex::generate($employee->national_id);
            }

            if ($employee->isDirty('tax_id')) {
                $employee->tax_id_hash = BlindIndex::generate($employee->tax_id);
            }
        });
    }

    public function getMaskedNationalIdAttribute(): ?string
    {
        if (! $this->national_id) {
            return null;
        }

        $len = strlen($this->national_id);
        if ($len <= 8) {
            return str_repeat('*', $len);
        }

        return substr($this->national_id, 0, 4).str_repeat('*', $len - 8).substr($this->national_id, -4);
    }

    public function getMaskedBankAccountNoAttribute(): ?string
    {
        if (! $this->bank_account_no) {
            return null;
        }

        $len = strlen($this->bank_account_no);
        if ($len <= 4) {
            return str_repeat('*', $len);
        }

        return str_repeat('*', $len - 4).substr($this->bank_account_no, -4);
    }

    public function getHasTaxIdAttribute(): bool
    {
        return ! empty($this->tax_id);
    }

    public function getHasBpjsHealthNoAttribute(): bool
    {
        return ! empty($this->bpjs_health_no);
    }

    public function getHasBpjsEmploymentNoAttribute(): bool
    {
        return ! empty($this->bpjs_employment_no);
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function position(): BelongsTo
    {
        return $this->belongsTo(Position::class);
    }

    public function manager(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'manager_id');
    }

    public function subordinates(): HasMany
    {
        return $this->hasMany(Employee::class, 'manager_id');
    }

    public function user(): HasOne
    {
        return $this->hasOne(User::class);
    }

    public function families(): HasMany
    {
        return $this->hasMany(EmployeeFamily::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(EmployeeDocument::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(EmployeeHistory::class);
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    public function workSchedules(): HasMany
    {
        return $this->hasMany(WorkSchedule::class);
    }

    public function leaveBalances(): HasMany
    {
        return $this->hasMany(LeaveBalance::class);
    }

    public function leaveRequests(): HasMany
    {
        return $this->hasMany(LeaveRequest::class);
    }

    public function leaveLedgers(): HasMany
    {
        return $this->hasMany(LeaveLedger::class);
    }

    public function overtimes(): HasMany
    {
        return $this->hasMany(Overtime::class);
    }

    public function salary(): HasOne
    {
        return $this->hasOne(EmployeeSalary::class);
    }

    public function payslips(): HasMany
    {
        return $this->hasMany(Payslip::class);
    }

    public function reimbursementRequests(): HasMany
    {
        return $this->hasMany(ReimbursementRequest::class);
    }
}
