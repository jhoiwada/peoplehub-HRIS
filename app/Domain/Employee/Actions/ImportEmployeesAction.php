<?php

declare(strict_types=1);

namespace App\Domain\Employee\Actions;

use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Enums\ImportStatus;
use App\Domain\Employee\Models\Employee;
use App\Domain\Employee\Models\ImportLog;
use App\Domain\Employee\Support\BlindIndex;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Models\User;
use Carbon\CarbonImmutable;
use Exception;
use Illuminate\Support\Facades\DB;

class ImportEmployeesAction
{
    private const REQUIRED_HEADERS = [
        'employee_number',
        'full_name',
        'gender',
        'birth_date',
        'national_id',
        'employment_status',
        'join_date',
        'branch_code',
        'department_code',
        'position_code',
    ];

    public function execute(
        string $filePath,
        Company $company,
        User $user,
        ?string $originalFilename = null
    ): ImportLog {
        $log = ImportLog::create([
            'company_id' => $company->id,
            'imported_by' => $user->id,
            'filename' => $originalFilename ?? basename($filePath),
            'file_path' => $filePath,
            'status' => ImportStatus::PROCESSING,
        ]);

        if (! file_exists($filePath) || ! is_readable($filePath)) {
            $log->update([
                'status' => ImportStatus::FAILED,
                'errors_json' => [['row' => 1, 'column' => 'file', 'error' => 'Berkas CSV tidak dapat dibaca.']],
            ]);

            return $log;
        }

        $handle = fopen($filePath, 'r');
        if (! $handle) {
            $log->update([
                'status' => ImportStatus::FAILED,
                'errors_json' => [['row' => 1, 'column' => 'file', 'error' => 'Gagal membuka berkas CSV.']],
            ]);

            return $log;
        }

        $firstLine = fgets($handle);
        if ($firstLine === false) {
            fclose($handle);
            $log->update([
                'status' => ImportStatus::FAILED,
                'errors_json' => [['row' => 1, 'column' => 'file', 'error' => 'Berkas CSV kosong.']],
            ]);

            return $log;
        }

        // Strip UTF-8 byte order mark if present
        $cleanFirstLine = preg_replace('/^\xEF\xBB\xBF/', '', $firstLine);
        $delimiter = substr_count((string) $cleanFirstLine, ';') > substr_count((string) $cleanFirstLine, ',') ? ';' : ',';

        $headers = str_getcsv((string) $cleanFirstLine, $delimiter);
        $normalizedHeaders = array_map(function ($h) {
            $cleaned = trim((string) $h);

            return strtolower((string) preg_replace('/[^a-zA-Z0-9_]/', '_', $cleaned));
        }, $headers);

        $missingHeaders = array_diff(self::REQUIRED_HEADERS, $normalizedHeaders);
        if (! empty($missingHeaders)) {
            fclose($handle);
            $log->update([
                'status' => ImportStatus::FAILED,
                'errors_json' => [[
                    'row' => 1,
                    'column' => 'header',
                    'error' => 'Kolom wajib tidak ditemukan: '.implode(', ', $missingHeaders),
                ]],
            ]);

            return $log;
        }

        $headerMap = array_flip($normalizedHeaders);

        // Preload organizational entity codes to prevent per-row queries
        $branches = Branch::where('company_id', $company->id)
            ->get()
            ->keyBy(fn ($b) => strtoupper($b->code));

        $departments = Department::where('company_id', $company->id)
            ->get()
            ->keyBy(fn ($d) => strtoupper($d->code));

        $positions = Position::where('company_id', $company->id)
            ->get()
            ->keyBy(fn ($p) => strtoupper($p->code));

        $existingEmployeeNumbers = Employee::where('company_id', $company->id)
            ->pluck('id', 'employee_number')
            ->toArray();

        $existingNikHashes = Employee::where('company_id', $company->id)
            ->whereNotNull('national_id_hash')
            ->pluck('national_id_hash')
            ->flip()
            ->toArray();

        $seenInFileEmpNumbers = [];
        $seenInFileNikHashes = [];

        $totalRows = 0;
        $successfulRows = 0;
        $failedRows = 0;
        $allErrors = [];

        $rowNumber = 1;
        while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
            $rowNumber++;

            if ($this->isEmptyRow($row)) {
                continue;
            }

            $totalRows++;
            $rowErrors = [];

            $getVal = function (string $col) use ($row, $headerMap): ?string {
                if (! isset($headerMap[$col])) {
                    return null;
                }
                $val = trim($row[$headerMap[$col]] ?? '');

                return $val === '' ? null : $val;
            };

            // 1. Employee Number
            $empNumber = $getVal('employee_number');
            if (! $empNumber) {
                $rowErrors[] = ['column' => 'employee_number', 'error' => 'Nomor Induk Karyawan wajib diisi.'];
            } elseif (isset($existingEmployeeNumbers[$empNumber]) || isset($seenInFileEmpNumbers[$empNumber])) {
                $rowErrors[] = ['column' => 'employee_number', 'error' => "Nomor Induk Karyawan '{$empNumber}' sudah terdaftar."];
            } else {
                $seenInFileEmpNumbers[$empNumber] = true;
            }

            // 2. Full Name
            $fullName = $getVal('full_name');
            if (! $fullName || strlen($fullName) < 2) {
                $rowErrors[] = ['column' => 'full_name', 'error' => 'Nama lengkap minimal 2 karakter.'];
            }

            // 3. Gender
            $genderRaw = $getVal('gender');
            $gender = $this->parseGender($genderRaw);
            if (! $gender) {
                $rowErrors[] = ['column' => 'gender', 'error' => "Format jenis kelamin '{$genderRaw}' tidak valid (gunakan L/P atau Male/Female)."];
            }

            // 4. Birth Date
            $birthDateRaw = $getVal('birth_date');
            $birthDate = $this->parseDate($birthDateRaw);
            if (! $birthDate) {
                $rowErrors[] = ['column' => 'birth_date', 'error' => "Format tanggal lahir '{$birthDateRaw}' tidak valid (gunakan YYYY-MM-DD atau DD/MM/YYYY)."];
            }

            // 5. National ID (NIK KTP 16 digit)
            $nationalIdRaw = $getVal('national_id');
            $cleanNik = $nationalIdRaw ? preg_replace('/\D/', '', $nationalIdRaw) : '';
            if (strlen($cleanNik) !== 16) {
                $rowErrors[] = ['column' => 'national_id', 'error' => "NIK KTP harus tepat 16 digit angka (ditemukan: '{$nationalIdRaw}')."];
            } else {
                $nikHash = BlindIndex::generate($cleanNik);
                if (isset($existingNikHashes[$nikHash]) || isset($seenInFileNikHashes[$nikHash])) {
                    $rowErrors[] = ['column' => 'national_id', 'error' => 'NIK KTP sudah terdaftar pada sistem.'];
                } else {
                    $seenInFileNikHashes[$nikHash] = true;
                }
            }

            // 6. Employment Status
            $empStatusRaw = $getVal('employment_status');
            $empStatus = $this->parseEmploymentStatus($empStatusRaw);
            if (! $empStatus) {
                $rowErrors[] = ['column' => 'employment_status', 'error' => "Status kepegawaian '{$empStatusRaw}' tidak valid (tetap, kontrak, probasi, magang)."];
            }

            // 7. Join Date
            $joinDateRaw = $getVal('join_date');
            $joinDate = $this->parseDate($joinDateRaw);
            if (! $joinDate) {
                $rowErrors[] = ['column' => 'join_date', 'error' => "Format tanggal bergabung '{$joinDateRaw}' tidak valid."];
            }

            // 8. Branch Code
            $branchCode = $getVal('branch_code');
            $branch = $branchCode ? ($branches[strtoupper($branchCode)] ?? null) : null;
            if (! $branch) {
                $rowErrors[] = ['column' => 'branch_code', 'error' => "Kode cabang '{$branchCode}' tidak terdaftar pada perusahaan ini."];
            }

            // 9. Department Code
            $deptCode = $getVal('department_code');
            $department = $deptCode ? ($departments[strtoupper($deptCode)] ?? null) : null;
            if (! $department) {
                $rowErrors[] = ['column' => 'department_code', 'error' => "Kode departemen '{$deptCode}' tidak terdaftar pada perusahaan ini."];
            }

            // 10. Position Code
            $posCode = $getVal('position_code');
            $position = $posCode ? ($positions[strtoupper($posCode)] ?? null) : null;
            if (! $position) {
                $rowErrors[] = ['column' => 'position_code', 'error' => "Kode jabatan '{$posCode}' tidak terdaftar pada perusahaan ini."];
            }

            // 11. Manager check
            $managerEmpNumber = $getVal('manager_employee_number');
            $managerId = null;
            if ($managerEmpNumber) {
                $managerId = $existingEmployeeNumbers[$managerEmpNumber] ?? null;
                if (! $managerId) {
                    $rowErrors[] = ['column' => 'manager_employee_number', 'error' => "Atasan dengan NIK '{$managerEmpNumber}' tidak ditemukan di sistem."];
                }
            }

            // 12. Optional email check
            $emailWork = $getVal('email_work');
            if ($emailWork && ! filter_var($emailWork, FILTER_VALIDATE_EMAIL)) {
                $rowErrors[] = ['column' => 'email_work', 'error' => "Format email kantor '{$emailWork}' tidak valid."];
            }

            if (! empty($rowErrors)) {
                $failedRows++;
                foreach ($rowErrors as $err) {
                    $allErrors[] = [
                        'row' => $rowNumber,
                        'employee_number' => $empNumber ?? "Baris {$rowNumber}",
                        'column' => $err['column'],
                        'error' => $err['error'],
                    ];
                }

                continue;
            }

            // Insert valid employee
            try {
                DB::transaction(function () use (
                    $company,
                    $branch,
                    $department,
                    $position,
                    $managerId,
                    $empNumber,
                    $fullName,
                    $gender,
                    $birthDate,
                    $cleanNik,
                    $empStatus,
                    $joinDate,
                    $getVal
                ) {
                    Employee::create([
                        'company_id' => $company->id,
                        'branch_id' => $branch->id,
                        'department_id' => $department->id,
                        'position_id' => $position->id,
                        'manager_id' => $managerId,
                        'employee_number' => $empNumber,
                        'full_name' => $fullName,
                        'nickname' => $getVal('nickname'),
                        'gender' => $gender,
                        'birth_place' => $getVal('birth_place'),
                        'birth_date' => $birthDate,
                        'national_id' => $cleanNik,
                        'tax_id' => $getVal('tax_id'),
                        'ptkp_status' => $getVal('ptkp_status') ? strtoupper($getVal('ptkp_status')) : 'TK/0',
                        'email_work' => $getVal('email_work'),
                        'email_personal' => $getVal('email_personal'),
                        'phone' => $getVal('phone'),
                        'employment_status' => $empStatus,
                        'join_date' => $joinDate,
                        'bank_name' => $getVal('bank_name'),
                        'bank_account_no' => $getVal('bank_account_no'),
                        'bank_account_name' => $getVal('bank_account_name'),
                        'bpjs_health_no' => $getVal('bpjs_health_no'),
                        'bpjs_employment_no' => $getVal('bpjs_employment_no'),
                        'status' => EmployeeStatus::ACTIVE,
                    ]);
                });

                $successfulRows++;
            } catch (Exception $e) {
                $failedRows++;
                $allErrors[] = [
                    'row' => $rowNumber,
                    'employee_number' => $empNumber ?? "Baris {$rowNumber}",
                    'column' => 'system',
                    'error' => 'Gagal menyimpan ke basis data: '.$e->getMessage(),
                ];
            }
        }

        fclose($handle);

        $finalStatus = ImportStatus::COMPLETED;
        if ($failedRows > 0 && $successfulRows === 0) {
            $finalStatus = ImportStatus::FAILED;
        }

        $log->update([
            'status' => $finalStatus,
            'total_rows' => $totalRows,
            'successful_rows' => $successfulRows,
            'failed_rows' => $failedRows,
            'errors_json' => ! empty($allErrors) ? $allErrors : null,
        ]);

        return $log;
    }

    private function isEmptyRow(array $row): bool
    {
        foreach ($row as $val) {
            if (trim((string) $val) !== '') {
                return false;
            }
        }

        return true;
    }

    private function parseGender(?string $val): ?Gender
    {
        if (! $val) {
            return null;
        }

        $v = strtolower(trim($val));
        if (in_array($v, ['male', 'laki-laki', 'laki_laki', 'pria', 'l', 'm'], true)) {
            return Gender::MALE;
        }
        if (in_array($v, ['female', 'perempuan', 'wanita', 'p', 'f'], true)) {
            return Gender::FEMALE;
        }

        return null;
    }

    private function parseEmploymentStatus(?string $val): ?EmploymentStatus
    {
        if (! $val) {
            return null;
        }

        $v = strtolower(trim($val));
        if (in_array($v, ['permanent', 'tetap', 'pkwt'], true)) {
            return EmploymentStatus::PERMANENT;
        }
        if (in_array($v, ['contract', 'kontrak', 'pkwtt'], true)) {
            return EmploymentStatus::CONTRACT;
        }
        if (in_array($v, ['probation', 'probasi', 'percobaan'], true)) {
            return EmploymentStatus::PROBATION;
        }
        if (in_array($v, ['intern', 'magang', 'internship'], true)) {
            return EmploymentStatus::INTERN;
        }

        return null;
    }

    private function parseDate(?string $val): ?string
    {
        if (! $val) {
            return null;
        }

        $clean = trim($val);
        $formats = ['Y-m-d', 'd/m/Y', 'd-m-Y', 'Y/m/d'];

        foreach ($formats as $fmt) {
            try {
                $d = CarbonImmutable::createFromFormat($fmt, $clean);
                if ($d && $d->format($fmt) === $clean) {
                    return $d->toDateString();
                }
            } catch (Exception) {
                continue;
            }
        }

        return null;
    }
}
