<?php

declare(strict_types=1);

namespace App\Domain\Recruitment\Actions;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Position;
use App\Domain\Recruitment\Enums\ApplicationStage;
use App\Domain\Recruitment\Models\JobApplication;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ConvertApplicantToEmployeeAction
{
    public function execute(JobApplication $application, array $data = []): Employee
    {
        if ($application->current_stage !== ApplicationStage::HIRED) {
            throw ValidationException::withMessages([
                'stage' => 'Kandidat harus berstatus Diterima Bekerja (Hired) sebelum dapat dikonversi ke Karyawan.',
            ]);
        }

        if ($application->isConverted()) {
            throw ValidationException::withMessages([
                'hired_employee' => 'Pelamar ini sudah pernah dikonversi menjadi karyawan.',
            ]);
        }

        $job = $application->jobPosting;
        $companyId = $job->company_id;

        $branch = Branch::where('company_id', $companyId)->first();
        if (! $branch) {
            throw ValidationException::withMessages([
                'branch' => 'Kantor cabang perusahaan belum terdaftar.',
            ]);
        }

        $positionId = $job->position_id;
        if (! $positionId) {
            $pos = Position::firstOrCreate(
                ['company_id' => $companyId, 'department_id' => $job->department_id, 'name' => $job->title],
                ['code' => 'POS-'.strtoupper(substr(uniqid(), -4)), 'is_active' => true]
            );
            $positionId = $pos->id;
        }

        return DB::transaction(function () use ($application, $job, $companyId, $branch, $positionId, $data) {
            $count = Employee::where('company_id', $companyId)->count() + 1;
            $empNumber = sprintf('EMP-%04d', $count);

            $nationalId = ! empty($data['national_id'])
                ? trim($data['national_id'])
                : sprintf('3171%012d', $count);

            $birthDate = ! empty($data['birth_date'])
                ? CarbonImmutable::parse($data['birth_date'])->toDateString()
                : '1995-01-01';

            $gender = ! empty($data['gender'])
                ? Gender::from($data['gender'])
                : Gender::MALE;

            $newEmployee = Employee::create([
                'company_id' => $companyId,
                'branch_id' => $branch->id,
                'department_id' => $job->department_id,
                'position_id' => $positionId,
                'employee_number' => $empNumber,
                'full_name' => $application->applicant_name,
                'email_personal' => $application->email,
                'phone' => $application->phone,
                'gender' => $gender,
                'birth_date' => $birthDate,
                'national_id' => $nationalId,
                'employment_status' => $job->employment_type ?? EmploymentStatus::PERMANENT,
                'status' => EmployeeStatus::ACTIVE,
                'join_date' => CarbonImmutable::now()->toDateString(),
            ]);

            $application->update([
                'hired_employee_id' => $newEmployee->id,
            ]);

            return $newEmployee;
        });
    }
}
