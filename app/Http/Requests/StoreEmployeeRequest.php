<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\FamilyRelationship;
use App\Domain\Employee\Enums\Gender;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        return $user !== null && ($user->hasAnyRole(['super_admin', 'hr_admin']) || $user->can('employee.create'));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'company_id' => ['required', 'exists:companies,id'],
            'branch_id' => ['required', 'exists:branches,id'],
            'department_id' => ['required', 'exists:departments,id'],
            'position_id' => ['required', 'exists:positions,id'],
            'manager_id' => ['nullable', 'exists:employees,id'],
            'employee_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('employees')->where('company_id', $this->input('company_id')),
            ],
            'full_name' => ['required', 'string', 'max:255'],
            'nickname' => ['nullable', 'string', 'max:100'],
            'email_work' => ['nullable', 'email', 'max:255'],
            'email_personal' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'gender' => ['required', Rule::enum(Gender::class)],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['required', 'date'],
            'religion' => ['nullable', 'string', 'max:50'],
            'marital_status' => ['nullable', 'string', 'max:50'],
            'national_id' => ['required', 'string', 'min:16', 'max:16'],
            'tax_id' => ['nullable', 'string', 'max:30'],
            'ptkp_status' => ['required', 'string', 'max:10'],
            'bpjs_health_no' => ['nullable', 'string', 'max:30'],
            'bpjs_employment_no' => ['nullable', 'string', 'max:30'],
            'address_ktp' => ['nullable', 'string'],
            'address_domicile' => ['nullable', 'string'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'bank_account_no' => ['nullable', 'string', 'max:50'],
            'bank_account_name' => ['nullable', 'string', 'max:255'],
            'employment_status' => ['required', Rule::enum(EmploymentStatus::class)],
            'join_date' => ['required', 'date'],
            'contract_start' => ['nullable', 'date'],
            'contract_end' => ['nullable', 'date'],
            'status' => ['required', Rule::enum(EmployeeStatus::class)],
            'families' => ['nullable', 'array'],
            'families.*.name' => ['required_with:families', 'string', 'max:255'],
            'families.*.relationship' => ['required_with:families', Rule::enum(FamilyRelationship::class)],
            'families.*.birth_date' => ['nullable', 'date'],
            'families.*.is_dependent' => ['nullable', 'boolean'],
            'families.*.is_emergency_contact' => ['nullable', 'boolean'],
            'families.*.phone' => ['nullable', 'string', 'max:30'],
        ];
    }
}
