<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Domain\Announcement\Models\Announcement;
use App\Domain\Asset\Enums\AssetCategory;
use App\Domain\Asset\Enums\AssetCondition;
use App\Domain\Asset\Enums\AssetStatus;
use App\Domain\Asset\Models\CompanyAsset;
use App\Domain\Attendance\Enums\AttendanceStatus;
use App\Domain\Attendance\Enums\CorrectionStatus;
use App\Domain\Attendance\Enums\CorrectionType;
use App\Domain\Attendance\Models\Attendance;
use App\Domain\Attendance\Models\AttendanceCorrection;
use App\Domain\Attendance\Models\Shift;
use App\Domain\Attendance\Models\WorkSchedule;
use App\Domain\Audit\Models\AuditActivity;
use App\Domain\Calendar\Enums\EventCategory;
use App\Domain\Calendar\Enums\HolidayType;
use App\Domain\Calendar\Models\CompanyEvent;
use App\Domain\Calendar\Models\CompanyHoliday;
use App\Domain\Checklist\Enums\ChecklistType;
use App\Domain\Checklist\Models\ChecklistTemplate;
use App\Domain\Checklist\Models\EmployeeChecklist;
use App\Domain\Checklist\Models\EmployeeChecklistTask;
use App\Domain\Contract\Enums\ContractStatus;
use App\Domain\Contract\Models\EmployeeContract;
use App\Domain\Discipline\Enums\DisciplinaryStatus;
use App\Domain\Discipline\Enums\ViolationCategory;
use App\Domain\Discipline\Enums\WarningLevel;
use App\Domain\Discipline\Models\DisciplinaryWarning;
use App\Domain\Employee\Enums\EmployeeStatus;
use App\Domain\Employee\Enums\EmploymentStatus;
use App\Domain\Employee\Enums\Gender;
use App\Domain\Employee\Models\Employee;
use App\Domain\EmploymentLetter\Enums\LetterStatus;
use App\Domain\EmploymentLetter\Enums\LetterType;
use App\Domain\EmploymentLetter\Models\EmploymentLetter;
use App\Domain\ExitInterview\Enums\ExitInterviewStatus;
use App\Domain\ExitInterview\Enums\ExitReason;
use App\Domain\ExitInterview\Models\ExitInterview;
use App\Domain\Helpdesk\Enums\TicketCategory;
use App\Domain\Helpdesk\Enums\TicketPriority;
use App\Domain\Helpdesk\Enums\TicketStatus;
use App\Domain\Helpdesk\Models\HelpdeskTicket;
use App\Domain\Leave\Enums\LeaveStatus;
use App\Domain\Leave\Models\LeaveBalance;
use App\Domain\Leave\Models\LeaveRequest;
use App\Domain\Leave\Models\LeaveType;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Company;
use App\Domain\Organization\Models\Department;
use App\Domain\Organization\Models\Position;
use App\Domain\Overtime\Enums\BulkOvertimeStatus;
use App\Domain\Overtime\Enums\OvertimeCompensationType;
use App\Domain\Overtime\Enums\OvertimeProjectStatus;
use App\Domain\Overtime\Enums\OvertimeStatus;
use App\Domain\Overtime\Enums\ToilLedgerType;
use App\Domain\Overtime\Models\BulkOvertimeEmployee;
use App\Domain\Overtime\Models\BulkOvertimeOrder;
use App\Domain\Overtime\Models\Overtime;
use App\Domain\Overtime\Models\OvertimeProject;
use App\Domain\Overtime\Models\ToilBalance;
use App\Domain\Overtime\Models\ToilLedger;
use App\Domain\Payroll\Enums\PayrollPeriodStatus;
use App\Domain\Payroll\Enums\PayslipStatus;
use App\Domain\Payroll\Models\EmployeeSalary;
use App\Domain\Payroll\Models\PayrollPeriod;
use App\Domain\Payroll\Models\Payslip;
use App\Domain\Performance\Enums\AppraisalStatus;
use App\Domain\Performance\Enums\PeriodStatus;
use App\Domain\Performance\Enums\PerformanceGrade;
use App\Domain\Performance\Models\AppraisalPeriod;
use App\Domain\Performance\Models\PerformanceAppraisal;
use App\Domain\Recruitment\Enums\ApplicationStage;
use App\Domain\Recruitment\Enums\JobPostingStatus;
use App\Domain\Recruitment\Models\JobApplication;
use App\Domain\Recruitment\Models\JobPosting;
use App\Domain\Reimbursement\Enums\ReimbursementStatus;
use App\Domain\Reimbursement\Models\ReimbursementRequest;
use App\Domain\Reimbursement\Models\ReimbursementType;
use App\Domain\Survey\Enums\QuestionType;
use App\Domain\Survey\Enums\SurveyStatus;
use App\Domain\Survey\Enums\SurveyType;
use App\Domain\Survey\Models\Survey;
use App\Domain\Survey\Models\SurveyAnswer;
use App\Domain\Survey\Models\SurveyQuestion;
use App\Domain\Survey\Models\SurveyResponse;
use App\Domain\Training\Enums\TrainingStatus;
use App\Domain\Training\Enums\TrainingType;
use App\Domain\Training\Models\EmployeeTraining;
use App\Domain\Travel\Enums\BusinessTripStatus;
use App\Domain\Travel\Enums\TransportMode;
use App\Domain\Travel\Models\BusinessTrip;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ComprehensiveDummyDataSeeder extends Seeder
{
    public function run(): void
    {
        $today = CarbonImmutable::now();

        // 1. ORGANISASI: Company, Branches, Departments, Positions
        $company = Company::firstOrCreate(
            ['name' => 'PeopleHub Digital'],
            [
                'legal_name' => 'PT PeopleHub Digital Indonesia',
                'npwp' => '01.234.567.8-901.000',
                'address' => 'Gedung Menara Mandiri Lt. 18, Jl. Jend. Sudirman Kav. 54-55, Jakarta Selatan',
                'phone' => '+62 21 520 1234',
                'timezone' => 'Asia/Jakarta',
                'is_active' => true,
            ]
        );

        $jktBranch = Branch::firstOrCreate(
            ['code' => 'JKT-01'],
            [
                'company_id' => $company->id,
                'name' => 'Kantor Pusat Jakarta',
                'address' => 'Sudirman Central Business District (SCBD), Jakarta Selatan',
                'latitude' => -6.2255880,
                'longitude' => 106.8081230,
                'geofence_radius_m' => 100,
                'timezone' => 'Asia/Jakarta',
                'is_active' => true,
            ]
        );

        $bdgBranch = Branch::firstOrCreate(
            ['code' => 'BDG-01'],
            [
                'company_id' => $company->id,
                'name' => 'Bandung Technology Hub',
                'address' => 'Jl. Ir. H. Juanda No. 120, Dago, Bandung',
                'latitude' => -6.9024840,
                'longitude' => 107.6186480,
                'geofence_radius_m' => 100,
                'timezone' => 'Asia/Jakarta',
                'is_active' => true,
            ]
        );

        $subBranch = Branch::firstOrCreate(
            ['code' => 'SUB-01'],
            [
                'company_id' => $company->id,
                'name' => 'Cabang Surabaya',
                'address' => 'Jl. Pemuda No. 31-37, Embong Kaliasin, Genteng, Surabaya',
                'latitude' => -7.2654320,
                'longitude' => 112.7489120,
                'geofence_radius_m' => 100,
                'timezone' => 'Asia/Jakarta',
                'is_active' => true,
            ]
        );

        $departmentsData = [
            ['code' => 'EXEC', 'name' => 'Executive & Leadership'],
            ['code' => 'HRD', 'name' => 'Human Capital & Culture'],
            ['code' => 'ENG', 'name' => 'Engineering & Technology'],
            ['code' => 'FIN', 'name' => 'Finance & Accounting'],
            ['code' => 'OPS', 'name' => 'Operations & Supply Chain'],
            ['code' => 'MKT', 'name' => 'Marketing & Growth'],
            ['code' => 'LGL', 'name' => 'Legal & Corporate Compliance'],
        ];

        $deptMap = [];
        foreach ($departmentsData as $d) {
            $deptMap[$d['code']] = Department::firstOrCreate(
                ['code' => $d['code'], 'company_id' => $company->id],
                ['name' => $d['name']]
            );
        }

        $positionsData = [
            ['code' => 'POS-CEO', 'name' => 'Chief Executive Officer', 'dept' => 'EXEC'],
            ['code' => 'POS-HRM', 'name' => 'Human Capital Manager', 'dept' => 'HRD'],
            ['code' => 'POS-HRO', 'name' => 'Human Capital Operations Officer', 'dept' => 'HRD'],
            ['code' => 'POS-TL', 'name' => 'Engineering Tech Lead', 'dept' => 'ENG'],
            ['code' => 'POS-SDE', 'name' => 'Senior Software Engineer', 'dept' => 'ENG'],
            ['code' => 'POS-FDE', 'name' => 'Frontend Engineer', 'dept' => 'ENG'],
            ['code' => 'POS-QA', 'name' => 'Quality Assurance Specialist', 'dept' => 'ENG'],
            ['code' => 'POS-FM', 'name' => 'Finance & Accounting Manager', 'dept' => 'FIN'],
            ['code' => 'POS-ACC', 'name' => 'Accounting & Tax Specialist', 'dept' => 'FIN'],
            ['code' => 'POS-OPS', 'name' => 'Operations & Logistics Lead', 'dept' => 'OPS'],
            ['code' => 'POS-MKT', 'name' => 'Marketing & Growth Specialist', 'dept' => 'MKT'],
            ['code' => 'POS-LGL', 'name' => 'Corporate Legal Officer', 'dept' => 'LGL'],
        ];

        $posMap = [];
        foreach ($positionsData as $p) {
            $posMap[$p['code']] = Position::firstOrCreate(
                ['code' => $p['code'], 'company_id' => $company->id],
                [
                    'name' => $p['name'],
                    'department_id' => $deptMap[$p['dept']]->id,
                ]
            );
        }

        // 2. KARYAWAN: 25 Karyawan Lengkap
        $employeesCatalog = [
            ['emp_no' => 'EMP-001', 'name' => 'Budi Santoso', 'email' => 'admin@peoplehub.local', 'role' => 'super_admin', 'branch' => 'JKT-01', 'dept' => 'EXEC', 'pos' => 'POS-CEO', 'gender' => Gender::MALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 35000000, 'allowance' => 5000000],
            ['emp_no' => 'EMP-002', 'name' => 'Dewi Lestari', 'email' => 'dewi.lestari@peoplehub.local', 'role' => 'hr_admin', 'branch' => 'JKT-01', 'dept' => 'HRD', 'pos' => 'POS-HRM', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 18000000, 'allowance' => 3000000],
            ['emp_no' => 'EMP-003', 'name' => 'Ahmad Pratama', 'email' => 'ahmad.pratama@peoplehub.local', 'role' => 'employee', 'branch' => 'SUB-01', 'dept' => 'ENG', 'pos' => 'POS-TL', 'gender' => Gender::MALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 16000000, 'allowance' => 2500000],
            ['emp_no' => 'EMP-004', 'name' => 'Rina Kartika', 'email' => 'rina.kartika@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'FIN', 'pos' => 'POS-FM', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 17500000, 'allowance' => 2500000],
            ['emp_no' => 'EMP-005', 'name' => 'Hendra Gunawan', 'email' => 'hendra.gunawan@peoplehub.local', 'role' => 'employee', 'branch' => 'BDG-01', 'dept' => 'ENG', 'pos' => 'POS-SDE', 'gender' => Gender::MALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 15000000, 'allowance' => 2000000],
            ['emp_no' => 'EMP-006', 'name' => 'Siti Rahmawati', 'email' => 'siti.rahmawati@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'HRD', 'pos' => 'POS-HRO', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 8500000, 'allowance' => 1500000],
            ['emp_no' => 'EMP-007', 'name' => 'Doni Setiawan', 'email' => 'doni.setiawan@peoplehub.local', 'role' => 'employee', 'branch' => 'SUB-01', 'dept' => 'OPS', 'pos' => 'POS-OPS', 'gender' => Gender::MALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 12000000, 'allowance' => 2000000],
            ['emp_no' => 'EMP-008', 'name' => 'Maya Anggraini', 'email' => 'maya.anggraini@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'FIN', 'pos' => 'POS-ACC', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 9500000, 'allowance' => 1500000],
            ['emp_no' => 'EMP-009', 'name' => 'Fajar Prasetyo', 'email' => 'fajar.prasetyo@peoplehub.local', 'role' => 'employee', 'branch' => 'BDG-01', 'dept' => 'ENG', 'pos' => 'POS-FDE', 'gender' => Gender::MALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 11000000, 'allowance' => 1500000],
            ['emp_no' => 'EMP-010', 'name' => 'Eka Yuliana', 'email' => 'eka.yuliana@peoplehub.local', 'role' => 'employee', 'branch' => 'BDG-01', 'dept' => 'ENG', 'pos' => 'POS-QA', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 9000000, 'allowance' => 1200000],
            ['emp_no' => 'EMP-011', 'name' => 'Bayu Wicaksono', 'email' => 'bayu.wicaksono@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'LGL', 'pos' => 'POS-LGL', 'gender' => Gender::MALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 13500000, 'allowance' => 2000000],
            ['emp_no' => 'EMP-012', 'name' => 'Gita Permata', 'email' => 'gita.permata@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'MKT', 'pos' => 'POS-MKT', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 10500000, 'allowance' => 1800000],
            ['emp_no' => 'EMP-013', 'name' => 'Rio Firmansyah', 'email' => 'rio.firmansyah@peoplehub.local', 'role' => 'employee', 'branch' => 'BDG-01', 'dept' => 'ENG', 'pos' => 'POS-SDE', 'gender' => Gender::MALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 14000000, 'allowance' => 2000000],
            ['emp_no' => 'EMP-014', 'name' => 'Dian Kusuma', 'email' => 'dian.kusuma@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'HRD', 'pos' => 'POS-HRO', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 8000000, 'allowance' => 1200000],
            ['emp_no' => 'EMP-015', 'name' => 'Aditya Pratama', 'email' => 'aditya.pratama@peoplehub.local', 'role' => 'employee', 'branch' => 'SUB-01', 'dept' => 'OPS', 'pos' => 'POS-OPS', 'gender' => Gender::MALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 7500000, 'allowance' => 1000000],
            ['emp_no' => 'EMP-016', 'name' => 'Nurul Hidayah', 'email' => 'nurul.hidayah@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'HRD', 'pos' => 'POS-HRO', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 7800000, 'allowance' => 1000000],
            ['emp_no' => 'EMP-017', 'name' => 'Kevin Sanjaya', 'email' => 'kevin.sanjaya@peoplehub.local', 'role' => 'employee', 'branch' => 'BDG-01', 'dept' => 'ENG', 'pos' => 'POS-FDE', 'gender' => Gender::MALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 10500000, 'allowance' => 1500000],
            ['emp_no' => 'EMP-018', 'name' => 'Anisa Fitri', 'email' => 'anisa.fitri@peoplehub.local', 'role' => 'employee', 'branch' => 'SUB-01', 'dept' => 'OPS', 'pos' => 'POS-OPS', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 6500000, 'allowance' => 1000000],
            ['emp_no' => 'EMP-019', 'name' => 'Reza Rahardian', 'email' => 'reza.rahardian@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'MKT', 'pos' => 'POS-MKT', 'gender' => Gender::MALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 8000000, 'allowance' => 1200000],
            ['emp_no' => 'EMP-020', 'name' => 'Indah Puspitasari', 'email' => 'indah.puspitasari@peoplehub.local', 'role' => 'employee', 'branch' => 'BDG-01', 'dept' => 'ENG', 'pos' => 'POS-FDE', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 8500000, 'allowance' => 1200000],
            ['emp_no' => 'EMP-021', 'name' => 'Arif Rahman', 'email' => 'arif.rahman@peoplehub.local', 'role' => 'employee', 'branch' => 'SUB-01', 'dept' => 'OPS', 'pos' => 'POS-OPS', 'gender' => Gender::MALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 6200000, 'allowance' => 800000],
            ['emp_no' => 'EMP-022', 'name' => 'Putri Melati', 'email' => 'putri.melati@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'FIN', 'pos' => 'POS-ACC', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 7000000, 'allowance' => 1000000],
            ['emp_no' => 'EMP-023', 'name' => 'Dimas Anggara', 'email' => 'dimas.anggara@peoplehub.local', 'role' => 'employee', 'branch' => 'BDG-01', 'dept' => 'ENG', 'pos' => 'POS-FDE', 'gender' => Gender::MALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 9500000, 'allowance' => 1500000],
            ['emp_no' => 'EMP-024', 'name' => 'Wahyu Saputra', 'email' => 'wahyu.saputra@peoplehub.local', 'role' => 'employee', 'branch' => 'JKT-01', 'dept' => 'OPS', 'pos' => 'POS-OPS', 'gender' => Gender::MALE, 'status' => EmploymentStatus::PERMANENT, 'salary' => 7500000, 'allowance' => 1000000],
            ['emp_no' => 'EMP-025', 'name' => 'Tiara Lestari', 'email' => 'tiara.lestari@peoplehub.local', 'role' => 'employee', 'branch' => 'SUB-01', 'dept' => 'OPS', 'pos' => 'POS-OPS', 'gender' => Gender::FEMALE, 'status' => EmploymentStatus::CONTRACT, 'salary' => 6000000, 'allowance' => 800000],
        ];

        $branchMap = [
            'JKT-01' => $jktBranch,
            'BDG-01' => $bdgBranch,
            'SUB-01' => $subBranch,
        ];

        $employeeInstances = [];

        // Master Jenis Cuti
        $annualLeaveType = LeaveType::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'ANNUAL'],
            [
                'name' => 'Cuti Tahunan',
                'days_allowed' => 12,
                'is_paid' => true,
                'requires_attachment' => false,
                'deducts_annual_balance' => true,
                'is_active' => true,
            ]
        );

        $sickLeaveType = LeaveType::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SICK'],
            [
                'name' => 'Cuti Sakit',
                'days_allowed' => 14,
                'is_paid' => true,
                'requires_attachment' => true,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ]
        );

        $maternityLeaveType = LeaveType::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'MATERNITY'],
            [
                'name' => 'Cuti Melahirkan',
                'days_allowed' => 90,
                'is_paid' => true,
                'requires_attachment' => true,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ]
        );

        $specialLeaveType = LeaveType::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SPECIAL'],
            [
                'name' => 'Cuti Alasan Penting / Menikah',
                'days_allowed' => 3,
                'is_paid' => true,
                'requires_attachment' => false,
                'deducts_annual_balance' => false,
                'is_active' => true,
            ]
        );

        foreach ($employeesCatalog as $idx => $ec) {
            $branch = $branchMap[$ec['branch']];
            $dept = $deptMap[$ec['dept']];
            $pos = $posMap[$ec['pos']];

            $employee = Employee::firstOrCreate(
                ['employee_number' => $ec['emp_no']],
                [
                    'company_id' => $company->id,
                    'branch_id' => $branch->id,
                    'department_id' => $dept->id,
                    'position_id' => $pos->id,
                    'full_name' => $ec['name'],
                    'nickname' => explode(' ', $ec['name'])[0],
                    'email_work' => $ec['email'],
                    'email_personal' => strtolower(explode(' ', $ec['name'])[0]) . '@gmail.com',
                    'phone' => '+628' . str_pad((string) (123456780 + $idx), 9, '0', STR_PAD_LEFT),
                    'gender' => $ec['gender'],
                    'birth_place' => 'Jakarta',
                    'birth_date' => '199' . ($idx % 9) . '-04-12',
                    'religion' => 'Islam',
                    'marital_status' => $idx % 2 === 0 ? 'married' : 'single',
                    'national_id' => '31710' . str_pad((string) (1234567890 + $idx), 11, '0', STR_PAD_LEFT),
                    'tax_id' => '01.' . str_pad((string) (123 + $idx), 3, '0', STR_PAD_LEFT) . '.456.7-011.000',
                    'ptkp_status' => $idx % 2 === 0 ? 'K/1' : 'TK/0',
                    'bpjs_health_no' => '000' . str_pad((string) (1234567890 + $idx), 10, '0', STR_PAD_LEFT),
                    'bpjs_employment_no' => '190' . str_pad((string) (12345678 + $idx), 8, '0', STR_PAD_LEFT),
                    'address_ktp' => 'Jl. Mawar No. ' . ($idx + 1) . ', Jakarta',
                    'address_domicile' => 'Jl. Mawar No. ' . ($idx + 1) . ', Jakarta',
                    'bank_name' => $idx % 2 === 0 ? 'BCA' : 'Mandiri',
                    'bank_account_no' => '123' . str_pad((string) (4567890 + $idx), 7, '0', STR_PAD_LEFT),
                    'bank_account_name' => $ec['name'],
                    'employment_status' => $ec['status'],
                    'join_date' => '2023-01-15',
                    'status' => EmployeeStatus::ACTIVE,
                ]
            );

            $employeeInstances[] = $employee;

            // User account sync
            $user = User::firstOrCreate(
                ['email' => $ec['email']],
                [
                    'name' => $ec['name'],
                    'password' => Hash::make('password123'),
                    'email_verified_at' => $today,
                    'employee_id' => $employee->id,
                ]
            );

            if (! $user->hasRole($ec['role'])) {
                $user->assignRole($ec['role']);
            }

            // Gaji Pokok & Tunjangan Tetap
            EmployeeSalary::firstOrCreate(
                ['employee_id' => $employee->id],
                [
                    'basic_salary' => $ec['salary'],
                    'fixed_allowance' => $ec['allowance'],
                    'transport_allowance' => 1000000,
                    'meal_allowance' => 750000,
                    'bpjs_health_active' => true,
                    'bpjs_tk_active' => true,
                ]
            );

            // Kuota Saldo Cuti
            LeaveBalance::firstOrCreate(
                ['employee_id' => $employee->id, 'leave_type_id' => $annualLeaveType->id, 'year' => 2026],
                [
                    'allocated_days' => 12.0,
                    'used_days' => ($idx % 4),
                    'remaining_days' => 12.0 - ($idx % 4),
                ]
            );
        }

        // 3. POLA SHIFT & ROSTER JADWAL KERJA
        $shiftReg = Shift::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SH-REG'],
            [
                'name' => 'Jam Kerja Reguler (Office Hours)',
                'start_time' => '08:30:00',
                'end_time' => '17:30:00',
                'is_overnight' => false,
                'break_minutes' => 60,
                'late_tolerance_min' => 15,
                'early_leave_tolerance_min' => 0,
                'is_active' => true,
            ]
        );

        $shiftMorning = Shift::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SH-PAGI'],
            [
                'name' => 'Shift Pagi Operasional',
                'start_time' => '07:00:00',
                'end_time' => '15:30:00',
                'is_overnight' => false,
                'break_minutes' => 60,
                'late_tolerance_min' => 15,
                'early_leave_tolerance_min' => 0,
                'is_active' => true,
            ]
        );

        $shiftSiang = Shift::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'SH-SIANG'],
            [
                'name' => 'Shift Siang / Sore',
                'start_time' => '15:00:00',
                'end_time' => '23:30:00',
                'is_overnight' => false,
                'break_minutes' => 60,
                'late_tolerance_min' => 15,
                'early_leave_tolerance_min' => 0,
                'is_active' => true,
            ]
        );

        // Buat roster bulan berjalan untuk 12 karyawan
        for ($day = 1; $day <= 20; $day++) {
            $scheduleDate = $today->startOfMonth()->addDays($day - 1);
            if ($scheduleDate->isWeekend()) {
                continue;
            }

            foreach (array_slice($employeeInstances, 0, 12) as $sIdx => $emp) {
                $chosenShift = ($sIdx % 3 === 0) ? $shiftMorning : (($sIdx % 3 === 1) ? $shiftReg : $shiftSiang);
                WorkSchedule::firstOrCreate(
                    [
                        'employee_id' => $emp->id,
                        'date' => $scheduleDate->toDateString(),
                    ],
                    [
                        'shift_id' => $chosenShift->id,
                        'is_off' => false,
                    ]
                );
            }
        }

        // 4. PRESENSI KEHADIRAN (14 Hari Terakhir untuk 15 Karyawan)
        for ($i = 1; $i <= 14; $i++) {
            $attDate = $today->subDays($i);
            if ($attDate->isWeekend()) {
                continue;
            }

            foreach (array_slice($employeeInstances, 0, 15) as $eIdx => $emp) {
                $isLate = ($eIdx % 6 === 0);
                Attendance::firstOrCreate(
                    [
                        'employee_id' => $emp->id,
                        'date' => $attDate->toDateString(),
                    ],
                    [
                        'shift_id' => $shiftReg->id,
                        'clock_in_at' => $attDate->setTime(8, $isLate ? 25 : 5)->toDateTimeString(),
                        'clock_out_at' => $attDate->setTime(17, 30)->toDateTimeString(),
                        'clock_in_lat' => -6.2255880,
                        'clock_in_lng' => 106.8081230,
                        'clock_out_lat' => -6.2255880,
                        'clock_out_lng' => 106.8081230,
                        'clock_in_distance_m' => 15,
                        'clock_out_distance_m' => 20,
                        'status' => $isLate ? 'late' : 'present',
                        'late_minutes' => $isLate ? 25 : 0,
                        'work_minutes' => 540,
                    ]
                );
            }
        }

        // 5. KOREKSI ABSENSI (6 Pengajuan Realistis)
        $correctionSamples = [
            [
                'emp_idx' => 2,
                'date' => $today->subDays(2)->toDateString(),
                'type' => CorrectionType::CLOCK_IN,
                'status' => CorrectionStatus::APPROVED,
                'reason' => 'Lupa tap GPS saat tiba karena langsung mendampingi vendor server',
                'approved_by' => 2,
            ],
            [
                'emp_idx' => 4,
                'date' => $today->subDays(3)->toDateString(),
                'type' => CorrectionType::CLOCK_OUT,
                'status' => CorrectionStatus::APPROVED,
                'reason' => 'HP kehabisan baterai saat lembur deploy malam',
                'approved_by' => 2,
            ],
            [
                'emp_idx' => 6,
                'date' => $today->subDays(1)->toDateString(),
                'type' => CorrectionType::BOTH,
                'status' => CorrectionStatus::PENDING,
                'reason' => 'Koneksi internet kantor sempat offline saat presensi',
                'approved_by' => null,
            ],
            [
                'emp_idx' => 8,
                'date' => $today->subDays(4)->toDateString(),
                'type' => CorrectionType::CLOCK_IN,
                'status' => CorrectionStatus::REJECTED,
                'reason' => 'Ketinggalan kereta KRL Commuter Line',
                'approved_by' => 2,
            ],
            [
                'emp_idx' => 9,
                'date' => $today->subDays(5)->toDateString(),
                'type' => CorrectionType::CLOCK_IN,
                'status' => CorrectionStatus::APPROVED,
                'reason' => 'Kunjungan langsung ke klien SCBD sejak pagi hari',
                'approved_by' => 2,
            ],
            [
                'emp_idx' => 11,
                'date' => $today->subDays(6)->toDateString(),
                'type' => CorrectionType::CLOCK_OUT,
                'status' => CorrectionStatus::PENDING,
                'reason' => 'Lupa tap clock out saat pulang briefing tim marketing',
                'approved_by' => null,
            ],
        ];

        foreach ($correctionSamples as $cs) {
            $emp = $employeeInstances[$cs['emp_idx']];
            AttendanceCorrection::firstOrCreate(
                ['employee_id' => $emp->id, 'date' => $cs['date']],
                [
                    'correction_type' => $cs['type'],
                    'requested_clock_in_at' => CarbonImmutable::parse($cs['date'])->setTime(8, 30)->toDateTimeString(),
                    'requested_clock_out_at' => CarbonImmutable::parse($cs['date'])->setTime(17, 30)->toDateTimeString(),
                    'reason' => $cs['reason'],
                    'status' => $cs['status'],
                    'approved_by' => $cs['approved_by'],
                    'approved_at' => $cs['approved_by'] ? $today->subDays(1) : null,
                    'rejection_reason' => $cs['status'] === CorrectionStatus::REJECTED ? 'Keterlambatan karena transportasi umum tidak termasuk kriteria koreksi presensi' : null,
                ]
            );
        }

        // 6. PENGAJUAN CUTI (10 Pengajuan Bervariasi)
        $leaveSamples = [
            ['emp_idx' => 4, 'type' => $annualLeaveType, 'days' => 2, 'sub_days' => 8, 'status' => 'approved', 'reason' => 'Urusan keluarga di kampung halaman'],
            ['emp_idx' => 2, 'type' => $sickLeaveType, 'days' => 2, 'sub_days' => 12, 'status' => 'approved', 'reason' => 'Demam dan radang tenggorokan (Surat Dokter Terlampir)'],
            ['emp_idx' => 6, 'type' => $annualLeaveType, 'days' => 3, 'sub_days' => 4, 'status' => 'pending', 'reason' => 'Liburan keluarga akhir tahun'],
            ['emp_idx' => 7, 'type' => $specialLeaveType, 'days' => 3, 'sub_days' => 15, 'status' => 'approved', 'reason' => 'Izin melangsungkan akad pernikahan'],
            ['emp_idx' => 8, 'type' => $annualLeaveType, 'days' => 1, 'sub_days' => 2, 'status' => 'pending', 'reason' => 'Perpanjangan dokumen paspor di kantor imigrasi'],
            ['emp_idx' => 9, 'type' => $annualLeaveType, 'days' => 4, 'sub_days' => 20, 'status' => 'approved', 'reason' => 'Cuti tahunan mendampingi orang tua berobat'],
            ['emp_idx' => 10, 'type' => $sickLeaveType, 'days' => 1, 'sub_days' => 6, 'status' => 'approved', 'reason' => 'Sakit gigi dan penambalan di klinik spesialis'],
            ['emp_idx' => 12, 'type' => $annualLeaveType, 'days' => 5, 'sub_days' => 1, 'status' => 'pending', 'reason' => 'Acara keagamaan keluarga di luar kota'],
            ['emp_idx' => 14, 'type' => $annualLeaveType, 'days' => 2, 'sub_days' => 9, 'status' => 'rejected', 'reason' => 'Pengajuan mendadak bersamaan dengan jadwal audit bulanan'],
            ['emp_idx' => 5, 'type' => $maternityLeaveType, 'days' => 90, 'sub_days' => 40, 'status' => 'approved', 'reason' => 'Cuti melahirkan anak pertama (Surat Dokter Kandungan RS Hermina)'],
        ];

        foreach ($leaveSamples as $ls) {
            $emp = $employeeInstances[$ls['emp_idx']];
            $startDate = $today->subDays($ls['sub_days']);
            $endDate = $startDate->addDays($ls['days'] - 1);

            LeaveRequest::firstOrCreate(
                ['employee_id' => $emp->id, 'start_date' => $startDate->toDateString()],
                [
                    'leave_type_id' => $ls['type']->id,
                    'end_date' => $endDate->toDateString(),
                    'total_days' => $ls['days'],
                    'reason' => $ls['reason'],
                    'status' => $ls['status'],
                    'approved_by' => $ls['status'] === 'approved' ? 2 : null,
                    'approved_at' => $ls['status'] === 'approved' ? $startDate->subDays(1) : null,
                    'rejection_reason' => $ls['status'] === 'rejected' ? 'Mohon koordinasikan ulang dengan team lead karena jadwal audit bersamaan' : null,
                ]
            );
        }

        // 7. LEMBUR, SPL MASSAL & TOIL (Banyak Data)
        $otProject1 = OvertimeProject::firstOrCreate(
            ['code' => 'PRJ-INFRA-2026'],
            [
                'company_id' => $company->id,
                'department_id' => $deptMap['ENG']->id,
                'name' => 'Migrasi Data Center & Infrastruktur Core',
                'description' => 'Upgrade arsitektur database dan keamanan jaringan cloud',
                'budget_hours' => 120,
                'budget_amount' => 25000000,
                'used_hours' => 38,
                'used_amount' => 7200000,
                'start_date' => $today->subDays(30)->toDateString(),
                'end_date' => $today->addDays(30)->toDateString(),
                'status' => 'active',
            ]
        );

        $otProject2 = OvertimeProject::firstOrCreate(
            ['code' => 'PRJ-MOBILE-2026'],
            [
                'company_id' => $company->id,
                'department_id' => $deptMap['ENG']->id,
                'name' => 'Pengembangan Mobile App ESS PeopleHub',
                'description' => 'Aplikasi native Android & iOS untuk presensi dan pengajuan cuti',
                'budget_hours' => 80,
                'budget_amount' => 18000000,
                'used_hours' => 22,
                'used_amount' => 4500000,
                'start_date' => $today->subDays(20)->toDateString(),
                'end_date' => $today->addDays(40)->toDateString(),
                'status' => 'active',
            ]
        );

        $otProject3 = OvertimeProject::firstOrCreate(
            ['code' => 'PRJ-AUDIT-2026'],
            [
                'company_id' => $company->id,
                'department_id' => $deptMap['FIN']->id,
                'name' => 'Penyusunan Laporan Keuangan & Audit Pajak Tahunan',
                'description' => 'Penutupan buku akhir tahun dan rekonsiliasi PPh 21 TER',
                'budget_hours' => 60,
                'budget_amount' => 12000000,
                'used_hours' => 15,
                'used_amount' => 2800000,
                'start_date' => $today->subDays(15)->toDateString(),
                'end_date' => $today->addDays(45)->toDateString(),
                'status' => 'active',
            ]
        );

        $bulkOrder1 = BulkOvertimeOrder::firstOrCreate(
            ['order_number' => '001/SPL-MASSAL/ENG/PH/XI/2026'],
            [
                'company_id' => $company->id,
                'department_id' => $deptMap['ENG']->id,
                'project_id' => $otProject1->id,
                'created_by' => 1,
                'title' => 'Pemeliharaan Server & Database Rutin Akhir Pekan',
                'reason' => 'Maintenance berkala dan peremajaan sistem operasi server',
                'date' => $today->subDays(3)->toDateString(),
                'start_time' => '18:00',
                'end_time' => '22:00',
                'duration_minutes' => 240,
                'is_holiday' => false,
                'compensation_type' => 'paid',
                'total_employees' => 3,
                'total_hours' => 12.0,
                'total_estimated_cost' => 1850000,
                'status' => 'published',
            ]
        );

        $bulkOrder2 = BulkOvertimeOrder::firstOrCreate(
            ['order_number' => '002/SPL-MASSAL/FIN/PH/XI/2026'],
            [
                'company_id' => $company->id,
                'department_id' => $deptMap['FIN']->id,
                'project_id' => $otProject3->id,
                'created_by' => 1,
                'title' => 'Closing Buku Bulanan dan Rekonsiliasi Bank',
                'reason' => 'Finalisasi laporan keuangan kuartal 4',
                'date' => $today->subDays(7)->toDateString(),
                'start_time' => '17:30',
                'end_time' => '21:30',
                'duration_minutes' => 240,
                'is_holiday' => false,
                'compensation_type' => 'paid',
                'total_employees' => 2,
                'total_hours' => 8.0,
                'total_estimated_cost' => 1200000,
                'status' => 'published',
            ]
        );

        // Multiple Overtimes (10 records)
        $overtimeSamples = [
            ['emp_idx' => 2, 'date' => $today->subDays(3)->toDateString(), 'comp' => OvertimeCompensationType::PAID, 'status' => OvertimeStatus::APPROVED, 'hours' => 4, 'prj' => $otProject1, 'bulk' => $bulkOrder1],
            ['emp_idx' => 4, 'date' => $today->subDays(4)->toDateString(), 'comp' => OvertimeCompensationType::COMPENSATORY_OFF, 'status' => OvertimeStatus::APPROVED, 'hours' => 3, 'prj' => $otProject1, 'bulk' => null],
            ['emp_idx' => 7, 'date' => $today->subDays(7)->toDateString(), 'comp' => OvertimeCompensationType::PAID, 'status' => OvertimeStatus::APPROVED, 'hours' => 4, 'prj' => $otProject3, 'bulk' => $bulkOrder2],
            ['emp_idx' => 8, 'date' => $today->subDays(7)->toDateString(), 'comp' => OvertimeCompensationType::PAID, 'status' => OvertimeStatus::APPROVED, 'hours' => 4, 'prj' => $otProject3, 'bulk' => $bulkOrder2],
            ['emp_idx' => 9, 'date' => $today->subDays(2)->toDateString(), 'comp' => OvertimeCompensationType::PAID, 'status' => OvertimeStatus::PENDING, 'hours' => 3, 'prj' => $otProject2, 'bulk' => null],
            ['emp_idx' => 10, 'date' => $today->subDays(2)->toDateString(), 'comp' => OvertimeCompensationType::COMPENSATORY_OFF, 'status' => OvertimeStatus::PENDING, 'hours' => 2, 'prj' => $otProject2, 'bulk' => null],
            ['emp_idx' => 12, 'date' => $today->subDays(5)->toDateString(), 'comp' => OvertimeCompensationType::PAID, 'status' => OvertimeStatus::APPROVED, 'hours' => 3, 'prj' => $otProject2, 'bulk' => null],
            ['emp_idx' => 14, 'date' => $today->subDays(6)->toDateString(), 'comp' => OvertimeCompensationType::PAID, 'status' => OvertimeStatus::REJECTED, 'hours' => 2, 'prj' => null, 'bulk' => null],
            ['emp_idx' => 16, 'date' => $today->subDays(1)->toDateString(), 'comp' => OvertimeCompensationType::COMPENSATORY_OFF, 'status' => OvertimeStatus::PENDING, 'hours' => 3, 'prj' => $otProject2, 'bulk' => null],
            ['emp_idx' => 18, 'date' => $today->subDays(8)->toDateString(), 'comp' => OvertimeCompensationType::PAID, 'status' => OvertimeStatus::APPROVED, 'hours' => 4, 'prj' => null, 'bulk' => null],
        ];

        foreach ($overtimeSamples as $os) {
            $emp = $employeeInstances[$os['emp_idx']];
            $ot = Overtime::firstOrCreate(
                ['employee_id' => $emp->id, 'date' => $os['date']],
                [
                    'start_time' => '18:00',
                    'end_time' => '22:00',
                    'duration_minutes' => $os['hours'] * 60,
                    'multiplier_hours' => $os['hours'] * 1.5,
                    'hourly_rate' => 90000,
                    'calculated_amount' => $os['hours'] * 1.5 * 90000,
                    'compensation_type' => $os['comp'],
                    'reason' => 'Penyelesaian target sprint dan kebutuhan operasional',
                    'status' => $os['status'],
                    'approved_by' => $os['status'] === OvertimeStatus::APPROVED ? 1 : null,
                    'approved_at' => $os['status'] === OvertimeStatus::APPROVED ? $today->subDays(1) : null,
                    'bulk_overtime_order_id' => $os['bulk']?->id,
                    'overtime_project_id' => $os['prj']?->id,
                ]
            );

            if ($os['bulk']) {
                BulkOvertimeEmployee::firstOrCreate(
                    [
                        'bulk_overtime_order_id' => $os['bulk']->id,
                        'employee_id' => $emp->id,
                    ],
                    [
                        'overtime_id' => $ot->id,
                        'status' => 'assigned',
                    ]
                );
            }
        }

        // TOIL Balances & Ledgers
        foreach ([4, 10, 16] as $toilIdx) {
            $tEmp = $employeeInstances[$toilIdx];
            $tBal = ToilBalance::firstOrCreate(
                ['employee_id' => $tEmp->id],
                [
                    'balance_hours' => 8.0,
                    'total_earned_hours' => 12.0,
                    'total_used_hours' => 4.0,
                    'total_expired_hours' => 0,
                ]
            );

            ToilLedger::firstOrCreate(
                ['employee_id' => $tEmp->id, 'notes' => 'Akrual kompensasi lembur shift weekend'],
                [
                    'type' => ToilLedgerType::CREDIT,
                    'hours' => 8.0,
                    'balance_after' => 8.0,
                    'effective_date' => $today->subDays(5)->toDateString(),
                    'expires_at' => $today->addDays(90)->toDateString(),
                    'created_by' => 1,
                ]
            );
        }

        // 8. PAYROLL PERIOD & SLIP GAJI
        $payrollPeriod = PayrollPeriod::firstOrCreate(
            ['name' => 'Payroll Oktober 2026', 'company_id' => $company->id],
            [
                'start_date' => '2026-10-01',
                'end_date' => '2026-10-31',
                'payment_date' => '2026-10-28',
                'status' => 'paid',
                'total_gross' => 245000000,
                'total_tax' => 16500000,
                'total_take_home_pay' => 218500000,
                'processed_by' => 1,
                'approved_by' => 1,
                'approved_at' => '2026-10-28 10:00:00',
            ]
        );

        foreach (array_slice($employeeInstances, 0, 10) as $pEmp) {
            $sal = $pEmp->salary;
            $basic = $sal ? (float) $sal->basic_salary : 10000000;
            $allow = $sal ? (float) $sal->fixed_allowance : 2000000;
            $gross = $basic + $allow + 500000;
            $tax = $gross * 0.05;
            $thp = $gross - $tax - 250000;

            Payslip::firstOrCreate(
                ['payroll_period_id' => $payrollPeriod->id, 'employee_id' => $pEmp->id],
                [
                    'basic_salary' => $basic,
                    'fixed_allowance' => $allow,
                    'overtime_amount' => 500000,
                    'gross_income' => $gross,
                    'bpjs_health_employee' => 100000,
                    'bpjs_jht_employee' => 200000,
                    'bpjs_jp_employee' => 100000,
                    'pph21_amount' => $tax,
                    'total_deductions' => $tax + 400000,
                    'take_home_pay' => $thp,
                    'status' => 'published',
                ]
            );
        }

        // 9. REIMBURSEMENT (Master Tipe + 10 Data Klaim)
        $medType = ReimbursementType::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'MED'],
            [
                'name' => 'Rawat Jalan & Pengobatan',
                'description' => 'Klaim resep dokter, klinik umum, dan pemeriksaan medis darurat',
                'max_amount_per_claim' => 2500000,
                'requires_receipt' => true,
                'is_active' => true,
            ]
        );

        $trnType = ReimbursementType::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'TRN'],
            [
                'name' => 'Transportasi & Bensin Dinas',
                'description' => 'Klaim Grab/Gojek korporat, tol, dan bensin dinas luar kantor',
                'max_amount_per_claim' => 1500000,
                'requires_receipt' => true,
                'is_active' => true,
            ]
        );

        $opsType = ReimbursementType::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'OPS'],
            [
                'name' => 'Komunikasi & Kuota Internet',
                'description' => 'Tunjangan pulsa dan internet karyawan kerja remote/lapangan',
                'max_amount_per_claim' => 500000,
                'requires_receipt' => true,
                'is_active' => true,
            ]
        );

        $eduType = ReimbursementType::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'EDU'],
            [
                'name' => 'Buku & Kursus Teknis',
                'description' => 'Pembelian materi belajar, lisensi software edukasi, dan buku',
                'max_amount_per_claim' => 2000000,
                'requires_receipt' => true,
                'is_active' => true,
            ]
        );

        $reimburseSamples = [
            ['emp_idx' => 2, 'type' => $medType, 'amount' => 750000, 'desc' => 'Pemeriksaan dokter spesialis dan obat flu di RS Siloam', 'status' => ReimbursementStatus::PAID, 'sub_days' => 8],
            ['emp_idx' => 4, 'type' => $trnType, 'amount' => 320000, 'desc' => 'Transport GrabCar meeting dinas ke kantor Kemenaker', 'status' => ReimbursementStatus::PAID, 'sub_days' => 10],
            ['emp_idx' => 5, 'type' => $opsType, 'amount' => 250000, 'desc' => 'Paket data Telkomsel Halo operasional on-call server', 'status' => ReimbursementStatus::APPROVED, 'sub_days' => 5],
            ['emp_idx' => 6, 'type' => $medType, 'amount' => 1200000, 'desc' => 'Klaim kacamata kerja anti-radiasi sesuai plafon tahunan', 'status' => ReimbursementStatus::PENDING, 'sub_days' => 3],
            ['emp_idx' => 7, 'type' => $trnType, 'amount' => 450000, 'desc' => 'Karcis tol dan bensin pengantaran dokumen legal ke Pengadilan', 'status' => ReimbursementStatus::PAID, 'sub_days' => 14],
            ['emp_idx' => 8, 'type' => $eduType, 'amount' => 1500000, 'desc' => 'Langganan kursus O\'Reilly Learning Platform 1 tahun', 'status' => ReimbursementStatus::APPROVED, 'sub_days' => 6],
            ['emp_idx' => 9, 'type' => $opsType, 'amount' => 300000, 'desc' => 'Reimburse kuota meeting Zoom koordinasi klien cabang Surabaya', 'status' => ReimbursementStatus::PENDING, 'sub_days' => 2],
            ['emp_idx' => 11, 'type' => $trnType, 'amount' => 280000, 'desc' => 'Taksi Bluebird ke bandara Soekarno-Hatta perjalanan dinas', 'status' => ReimbursementStatus::PAID, 'sub_days' => 12],
            ['emp_idx' => 13, 'type' => $medType, 'amount' => 1800000, 'desc' => 'Pemeriksaan laboratorium darah lengkap & rontgen thorax', 'status' => ReimbursementStatus::REJECTED, 'sub_days' => 7],
            ['emp_idx' => 15, 'type' => $trnType, 'amount' => 195000, 'desc' => 'Karcis parkir dan tol operasional gudang logistik', 'status' => ReimbursementStatus::PENDING, 'sub_days' => 1],
        ];

        foreach ($reimburseSamples as $rs) {
            $emp = $employeeInstances[$rs['emp_idx']];
            ReimbursementRequest::firstOrCreate(
                ['employee_id' => $emp->id, 'claim_date' => $today->subDays($rs['sub_days'])->toDateString(), 'reimbursement_type_id' => $rs['type']->id],
                [
                    'amount' => $rs['amount'],
                    'description' => $rs['desc'],
                    'status' => $rs['status'],
                    'approved_by_manager_id' => in_array($rs['status'], [ReimbursementStatus::APPROVED, ReimbursementStatus::PAID]) ? 1 : null,
                    'approved_by_manager_at' => in_array($rs['status'], [ReimbursementStatus::APPROVED, ReimbursementStatus::PAID]) ? $today->subDays($rs['sub_days'] - 1) : null,
                    'approved_by_finance_id' => $rs['status'] === ReimbursementStatus::PAID ? 4 : null,
                    'approved_by_finance_at' => $rs['status'] === ReimbursementStatus::PAID ? $today->subDays($rs['sub_days'] - 2) : null,
                    'paid_at' => $rs['status'] === ReimbursementStatus::PAID ? $today->subDays($rs['sub_days'] - 3) : null,
                    'rejection_reason' => $rs['status'] === ReimbursementStatus::REJECTED ? 'Kuitansi tidak mencantumkan rincian obat atau diagnosa dokter' : null,
                ]
            );
        }

        // 10. PERJALANAN DINAS / SPPD (6 Data Lengkap)
        $tripSamples = [
            [
                'emp_idx' => 2,
                'no' => '001/SPPD/ENG/PH/XI/2026',
                'title' => 'Audit Teknis & Sinkronisasi Server Cabang Surabaya',
                'origin' => 'Jakarta Pusat',
                'dest' => 'Surabaya Rungkut',
                'sub_days' => 16,
                'days' => 4,
                'mode' => TransportMode::PLANE,
                'status' => BusinessTripStatus::SETTLED,
                'per_diem' => 1400000,
                'est_total' => 5900000,
                'act_total' => 5750000,
            ],
            [
                'emp_idx' => 1,
                'no' => '002/SPPD/HRD/PH/XI/2026',
                'title' => 'Workshop Manajemen Talenta & Sosialisasi PKWT Bandung',
                'origin' => 'Jakarta Pusat',
                'dest' => 'Bandung Dago',
                'sub_days' => 9,
                'days' => 2,
                'mode' => TransportMode::TRAIN,
                'status' => BusinessTripStatus::APPROVED,
                'per_diem' => 600000,
                'est_total' => 2200000,
                'act_total' => null,
            ],
            [
                'emp_idx' => 6,
                'no' => '003/SPPD/OPS/PH/XI/2026',
                'title' => 'Inspeksi Gudang dan Distribusi Logistik Surabaya ke Bali',
                'origin' => 'Surabaya Gubeng',
                'dest' => 'Denpasar Sanur',
                'sub_days' => 5,
                'days' => 3,
                'mode' => TransportMode::PLANE,
                'status' => BusinessTripStatus::PENDING_HR_FINANCE,
                'per_diem' => 900000,
                'est_total' => 3800000,
                'act_total' => null,
            ],
            [
                'emp_idx' => 3,
                'no' => '004/SPPD/FIN/PH/XI/2026',
                'title' => 'Audit Keuangan & Penutupan Rekening Cabang Medan',
                'origin' => 'Jakarta Pusat',
                'dest' => 'Medan Polonia',
                'sub_days' => 22,
                'days' => 4,
                'mode' => TransportMode::PLANE,
                'status' => BusinessTripStatus::SETTLED,
                'per_diem' => 1400000,
                'est_total' => 6200000,
                'act_total' => 6100000,
            ],
            [
                'emp_idx' => 8,
                'no' => '005/SPPD/ENG/PH/XI/2026',
                'title' => 'Implementasi Jaringan SD-WAN Bandung ke Yogyakarta',
                'origin' => 'Bandung',
                'dest' => 'Yogyakarta Malioboro',
                'sub_days' => 2,
                'days' => 3,
                'mode' => TransportMode::TRAIN,
                'status' => BusinessTripStatus::PENDING_MANAGER,
                'per_diem' => 900000,
                'est_total' => 2800000,
                'act_total' => null,
            ],
            [
                'emp_idx' => 11,
                'no' => '006/SPPD/MKT/PH/XI/2026',
                'title' => 'Pameran HR Tech Summit & Expo Indonesia di BSD Tangerang',
                'origin' => 'Jakarta Selatan',
                'dest' => 'ICE BSD Tangerang',
                'sub_days' => 1,
                'days' => 2,
                'mode' => TransportMode::RENTAL_CAR,
                'status' => BusinessTripStatus::APPROVED,
                'per_diem' => 500000,
                'est_total' => 1500000,
                'act_total' => null,
            ],
        ];

        foreach ($tripSamples as $ts) {
            $emp = $employeeInstances[$ts['emp_idx']];
            $depDate = $today->subDays($ts['sub_days']);
            $retDate = $depDate->addDays($ts['days'] - 1);

            BusinessTrip::firstOrCreate(
                ['sppd_number' => $ts['no']],
                [
                    'employee_id' => $emp->id,
                    'title' => $ts['title'],
                    'origin' => $ts['origin'],
                    'destination' => $ts['dest'],
                    'departure_date' => $depDate->toDateString(),
                    'return_date' => $retDate->toDateString(),
                    'total_days' => $ts['days'],
                    'transport_mode' => $ts['mode'],
                    'purpose' => 'Tugas kedinasan resmi perusahaan PeopleHub',
                    'per_diem_daily_rate' => 350000,
                    'per_diem_total' => $ts['per_diem'],
                    'estimated_transport_cost' => $ts['est_total'] - $ts['per_diem'] - 1000000,
                    'estimated_accommodation_cost' => 1000000,
                    'estimated_other_cost' => 200000,
                    'total_estimated_cost' => $ts['est_total'],
                    'cash_advance_requested' => $ts['est_total'] * 0.8,
                    'status' => $ts['status'],
                    'manager_approved_by' => in_array($ts['status'], [BusinessTripStatus::APPROVED, BusinessTripStatus::SETTLED, BusinessTripStatus::PENDING_HR_FINANCE]) ? 1 : null,
                    'manager_approved_at' => in_array($ts['status'], [BusinessTripStatus::APPROVED, BusinessTripStatus::SETTLED, BusinessTripStatus::PENDING_HR_FINANCE]) ? $depDate->subDays(3) : null,
                    'finance_approved_by' => in_array($ts['status'], [BusinessTripStatus::APPROVED, BusinessTripStatus::SETTLED]) ? 4 : null,
                    'finance_approved_at' => in_array($ts['status'], [BusinessTripStatus::APPROVED, BusinessTripStatus::SETTLED]) ? $depDate->subDays(2) : null,
                    'actual_cost' => $ts['act_total'],
                    'settlement_notes' => $ts['act_total'] ? 'Laporan pertanggungjawaban selesai dan sisa selisih dana telah disetor' : null,
                    'settled_at' => $ts['act_total'] ? $retDate->addDays(2) : null,
                    'settled_by' => $ts['act_total'] ? 4 : null,
                ]
            );
        }

        // 11. ASET PERUSAHAAN (12 Aset Bervariasi)
        $assetsData = [
            ['code' => 'AST-MBP-001', 'name' => 'MacBook Pro 14" M3 Pro 18GB/512GB', 'cat' => AssetCategory::LAPTOP, 'brand' => 'Apple', 'model' => 'MacBook Pro 14 M3', 'sn' => 'C02G45XYZ890', 'cost' => 32000000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 2],
            ['code' => 'AST-MBP-002', 'name' => 'MacBook Air 13" M2 16GB/512GB', 'cat' => AssetCategory::LAPTOP, 'brand' => 'Apple', 'model' => 'MacBook Air M2', 'sn' => 'C02H11ABC123', 'cost' => 19500000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 4],
            ['code' => 'AST-TPD-001', 'name' => 'Lenovo ThinkPad T14 Gen 4 Ryzen 7 32GB', 'cat' => AssetCategory::LAPTOP, 'brand' => 'Lenovo', 'model' => 'ThinkPad T14 Gen 4', 'sn' => 'PF49ABCD99', 'cost' => 22000000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 8],
            ['code' => 'AST-TPD-002', 'name' => 'Lenovo ThinkPad P16s Mobile Workstation', 'cat' => AssetCategory::LAPTOP, 'brand' => 'Lenovo', 'model' => 'ThinkPad P16s', 'sn' => 'PF50WXYZ01', 'cost' => 28000000, 'status' => AssetStatus::AVAILABLE, 'cond' => AssetCondition::NEW, 'emp_idx' => null],
            ['code' => 'AST-DEL-001', 'name' => 'Dell XPS 15 9530 Core i7 RTX 4050', 'cat' => AssetCategory::LAPTOP, 'brand' => 'Dell', 'model' => 'XPS 15 9530', 'sn' => 'DL7899XPS15', 'cost' => 31000000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 12],
            ['code' => 'AST-MON-001', 'name' => 'Dell UltraSharp 27" 4K USB-C Hub U2723QE', 'cat' => AssetCategory::MONITOR, 'brand' => 'Dell', 'model' => 'U2723QE', 'sn' => 'CN09K987654', 'cost' => 8500000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 2],
            ['code' => 'AST-MON-002', 'name' => 'LG 29" UltraWide IPS Monitor 29WN600', 'cat' => AssetCategory::MONITOR, 'brand' => 'LG', 'model' => '29WN600-W', 'sn' => 'LG334882190', 'cost' => 3200000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 4],
            ['code' => 'AST-MON-003', 'name' => 'Samsung Smart Monitor M7 32" 4K', 'cat' => AssetCategory::MONITOR, 'brand' => 'Samsung', 'model' => 'M7 LS32BM700', 'sn' => 'SAM8812349', 'cost' => 4800000, 'status' => AssetStatus::AVAILABLE, 'cond' => AssetCondition::GOOD, 'emp_idx' => null],
            ['code' => 'AST-VH-001', 'name' => 'Toyota Avanza Veloz 1.5 MT (B 1234 PH)', 'cat' => AssetCategory::VEHICLE, 'brand' => 'Toyota', 'model' => 'Veloz 1.5 MT', 'sn' => 'MHKB1234567890', 'cost' => 285000000, 'status' => AssetStatus::AVAILABLE, 'cond' => AssetCondition::GOOD, 'emp_idx' => null],
            ['code' => 'AST-VH-002', 'name' => 'Toyota Innova Zenix 2.0 V CVT (B 2345 PH)', 'cat' => AssetCategory::VEHICLE, 'brand' => 'Toyota', 'model' => 'Innova Zenix 2.0 V', 'sn' => 'MHKB2345678901', 'cost' => 420000000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 0],
            ['code' => 'AST-MC-001', 'name' => 'Honda Vario 160 CBS (B 4567 XYZ)', 'cat' => AssetCategory::VEHICLE, 'brand' => 'Honda', 'model' => 'Vario 160 CBS', 'sn' => 'MH1KF5118NK123', 'cost' => 27500000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 6],
            ['code' => 'AST-ACC-001', 'name' => 'Jabra Evolve2 65 UC Wireless Headset', 'cat' => AssetCategory::ACCESSORY, 'brand' => 'Jabra', 'model' => 'Evolve2 65', 'sn' => 'JB991200345', 'cost' => 3100000, 'status' => AssetStatus::ASSIGNED, 'cond' => AssetCondition::GOOD, 'emp_idx' => 2],
        ];

        foreach ($assetsData as $ad) {
            $assignedEmp = $ad['emp_idx'] !== null ? $employeeInstances[$ad['emp_idx']] : null;
            CompanyAsset::firstOrCreate(
                ['asset_code' => $ad['code']],
                [
                    'company_id' => $company->id,
                    'name' => $ad['name'],
                    'category' => $ad['cat'],
                    'brand' => $ad['brand'],
                    'model' => $ad['model'],
                    'serial_number' => $ad['sn'],
                    'purchase_date' => '2024-01-15',
                    'purchase_cost' => $ad['cost'],
                    'status' => $ad['status'],
                    'current_employee_id' => $assignedEmp?->id,
                    'assigned_date' => $assignedEmp ? '2024-02-01' : null,
                    'condition' => $ad['cond'],
                    'notes' => 'Aset inventaris resmi PeopleHub Digital',
                ]
            );
        }

        // 12. PELATIHAN & SERTIFIKASI (8 Data Beragam)
        $trainingCatalog = [
            ['emp_idx' => 7, 'title' => 'Sertifikasi Brevet Pajak Terpadu A & B', 'type' => TrainingType::CERTIFICATION, 'prov' => 'Ikatan Akuntan Indonesia (IAI)', 'cost' => 4500000, 'status' => TrainingStatus::COMPLETED, 'cert' => 'IAI-BRV-2026-8891'],
            ['emp_idx' => 2, 'title' => 'AWS Certified Solutions Architect Associate', 'type' => TrainingType::CERTIFICATION, 'prov' => 'Amazon Web Services Training Center', 'cost' => 5200000, 'status' => TrainingStatus::COMPLETED, 'cert' => 'AWS-SAA-2026-4412'],
            ['emp_idx' => 4, 'title' => 'Certified Scrum Master (CSM)', 'type' => TrainingType::CERTIFICATION, 'prov' => 'Scrum Alliance Indonesia', 'cost' => 6000000, 'status' => TrainingStatus::APPROVED, 'cert' => null],
            ['emp_idx' => 6, 'title' => 'Sertifikasi Ahli K3 Umum Kemenaker RI', 'type' => TrainingType::CERTIFICATION, 'prov' => 'PJK3 Kemenaker Indonesia Mandiri', 'cost' => 7500000, 'status' => TrainingStatus::APPROVED, 'cert' => null],
            ['emp_idx' => 8, 'title' => 'Advanced Laravel & Microservices Architecture', 'type' => TrainingType::EXTERNAL, 'prov' => 'Laracasts Enterprise & DevCoach', 'cost' => 3000000, 'status' => TrainingStatus::COMPLETED, 'cert' => 'LARACAST-2026-9021'],
            ['emp_idx' => 1, 'title' => 'Human Capital Business Partner (HCBP) Strategic', 'type' => TrainingType::EXTERNAL, 'prov' => 'PPM Manajemen Jakarta', 'cost' => 8000000, 'status' => TrainingStatus::PENDING, 'cert' => null],
            ['emp_idx' => 3, 'title' => 'Financial Modeling & Valuation Analyst (FMVA)', 'type' => TrainingType::CERTIFICATION, 'prov' => 'Corporate Finance Institute (CFI)', 'cost' => 6500000, 'status' => TrainingStatus::APPROVED, 'cert' => null],
            ['emp_idx' => 10, 'title' => 'ISO 27001 Information Security Lead Implementer', 'type' => TrainingType::INTERNAL, 'prov' => 'Internal InfoSec PeopleHub', 'cost' => 1500000, 'status' => TrainingStatus::PENDING, 'cert' => null],
        ];

        foreach ($trainingCatalog as $tc) {
            $emp = $employeeInstances[$tc['emp_idx']];
            EmployeeTraining::firstOrCreate(
                ['employee_id' => $emp->id, 'title' => $tc['title']],
                [
                    'company_id' => $company->id,
                    'training_type' => $tc['type'],
                    'provider' => $tc['prov'],
                    'location' => 'Jakarta Training Center / Online LMS',
                    'start_date' => $today->subDays(50)->toDateString(),
                    'end_date' => $today->subDays(20)->toDateString(),
                    'cost' => $tc['cost'],
                    'status' => $tc['status'],
                    'certificate_no' => $tc['cert'],
                    'certificate_issued_at' => $tc['cert'] ? $today->subDays(15) : null,
                    'approved_by' => 2,
                    'approved_at' => $today->subDays(55),
                ]
            );
        }

        // 13. EVALUASI KINERJA / KPI (8 Appraisals)
        $appraisalPeriod = AppraisalPeriod::firstOrCreate(
            ['name' => 'Evaluasi Kinerja Tahunan 2026', 'company_id' => $company->id],
            [
                'start_date' => '2026-01-01',
                'end_date' => '2026-12-31',
                'due_date' => '2026-12-15',
                'status' => PeriodStatus::ACTIVE,
            ]
        );

        $appraisalSamples = [
            ['emp_idx' => 2, 'mgr_idx' => 0, 'self' => 4.6, 'mgr' => 4.7, 'final' => 4.65, 'grade' => PerformanceGrade::A, 'status' => AppraisalStatus::COMPLETED],
            ['emp_idx' => 3, 'mgr_idx' => 0, 'self' => 4.4, 'mgr' => 4.5, 'final' => 4.45, 'grade' => PerformanceGrade::A, 'status' => AppraisalStatus::COMPLETED],
            ['emp_idx' => 4, 'mgr_idx' => 0, 'self' => 4.0, 'mgr' => 3.9, 'final' => 3.95, 'grade' => PerformanceGrade::B, 'status' => AppraisalStatus::COMPLETED],
            ['emp_idx' => 5, 'mgr_idx' => 2, 'self' => 3.8, 'mgr' => 3.7, 'final' => 3.75, 'grade' => PerformanceGrade::B, 'status' => AppraisalStatus::COMPLETED],
            ['emp_idx' => 6, 'mgr_idx' => 1, 'self' => 3.5, 'mgr' => 3.6, 'final' => 3.55, 'grade' => PerformanceGrade::B, 'status' => AppraisalStatus::COMPLETED],
            ['emp_idx' => 7, 'mgr_idx' => 3, 'self' => 4.2, 'mgr' => 4.3, 'final' => 4.25, 'grade' => PerformanceGrade::A, 'status' => AppraisalStatus::COMPLETED],
            ['emp_idx' => 8, 'mgr_idx' => 2, 'self' => 3.2, 'mgr' => 3.0, 'final' => 3.10, 'grade' => PerformanceGrade::C, 'status' => AppraisalStatus::COMPLETED],
            ['emp_idx' => 9, 'mgr_idx' => 2, 'self' => 4.0, 'mgr' => null, 'final' => null, 'grade' => null, 'status' => AppraisalStatus::MANAGER_REVIEW],
        ];

        foreach ($appraisalSamples as $as) {
            $emp = $employeeInstances[$as['emp_idx']];
            $mgr = $employeeInstances[$as['mgr_idx']];

            PerformanceAppraisal::firstOrCreate(
                ['employee_id' => $emp->id, 'company_id' => $company->id, 'period_id' => $appraisalPeriod->id],
                [
                    'manager_id' => $mgr->id,
                    'status' => $as['status'],
                    'self_score' => $as['self'],
                    'manager_score' => $as['mgr'],
                    'final_score' => $as['final'],
                    'final_grade' => $as['grade'],
                    'self_notes' => 'Pencapaian target OKR individu dan kontribusi dalam project tim',
                    'manager_notes' => 'Apresiasi atas dedikasi dan kualitas output selama kuartal kerja',
                    'completed_at' => $as['status'] === AppraisalStatus::COMPLETED ? $today->subDays(15) : null,
                ]
            );
        }

        // 14. SURAT PERINGATAN DISIPLIN / SP (5 Data)
        $warningSamples = [
            [
                'no' => '001/SP-1/HRD/PH/XI/2026',
                'emp_idx' => 14,
                'lvl' => WarningLevel::SP_1,
                'cat' => ViolationCategory::ATTENDANCE,
                'sub' => 'Surat Peringatan Pertama (SP 1) Pelanggaran Ketidakhadiran',
                'desc' => 'Terlambat masuk kerja lebih dari 60 menit sebanyak 4 kali dalam kurun waktu satu bulan kalender',
                'plan' => 'Wajib hadir tepat waktu pukul 08:30 dan memberikan notifikasi sebelumnya jika ada kendala darurat',
            ],
            [
                'no' => '002/ST/HRD/PH/X/2026',
                'emp_idx' => 17,
                'lvl' => WarningLevel::VERBAL_WARNING,
                'cat' => ViolationCategory::CONDUCT,
                'sub' => 'Surat Teguran Tertulis Kerapian & Protokol Kantor',
                'desc' => 'Tidak mengenakan ID card resmi karyawan saat beraktivitas di area kerja kantor pusat SCBD',
                'plan' => 'Wajib selalu mengenakan ID card dan berpakaian rapi sesuai pedoman etika perusahaan',
            ],
            [
                'no' => '003/SP-2/HRD/PH/XI/2026',
                'emp_idx' => 20,
                'lvl' => WarningLevel::SP_2,
                'cat' => ViolationCategory::PERFORMANCE,
                'sub' => 'Surat Peringatan Kedua (SP 2) Kelalaian Standar Prosedur QA',
                'desc' => 'Melewatkan tahapan regression test yang mengakibatkan error pada lingkungan deployment production',
                'plan' => 'Wajib mematuhi checklist deployment dan mendapatkan sign-off tech lead sebelum release',
            ],
            [
                'no' => '004/ST/HRD/PH/IX/2026',
                'emp_idx' => 22,
                'lvl' => WarningLevel::VERBAL_WARNING,
                'cat' => ViolationCategory::ATTENDANCE,
                'sub' => 'Surat Teguran Kedisiplinan Jam Istirahat',
                'desc' => 'Melebihi batas waktu istirahat siang lebih dari 30 menit tanpa izin supervisor',
                'plan' => 'Menyelesaikan istirahat tepat waktu pukul 13:00',
            ],
            [
                'no' => '005/SP-1/HRD/PH/XI/2026',
                'emp_idx' => 24,
                'lvl' => WarningLevel::SP_1,
                'cat' => ViolationCategory::COMPLIANCE,
                'sub' => 'Surat Peringatan Pertama (SP 1) Kepatuhan SOP Keselamatan Gudang',
                'desc' => 'Tidak menggunakan sepatu safety di area bongkar muat logistik gudang cabang Surabaya',
                'plan' => 'Wajib menggunakan APD lengkap saat memasuki zona operasional logistik',
            ],
        ];

        foreach ($warningSamples as $ws) {
            $emp = $employeeInstances[$ws['emp_idx']];
            DisciplinaryWarning::firstOrCreate(
                ['warning_letter_number' => $ws['no']],
                [
                    'company_id' => $company->id,
                    'employee_id' => $emp->id,
                    'issuer_id' => 2,
                    'warning_level' => $ws['lvl'],
                    'violation_category' => $ws['cat'],
                    'incident_date' => $today->subDays(12)->toDateString(),
                    'issued_date' => $today->subDays(10)->toDateString(),
                    'valid_until' => $today->addMonths(6)->toDateString(),
                    'subject' => $ws['sub'],
                    'description' => $ws['desc'],
                    'improvement_plan' => $ws['plan'],
                    'status' => DisciplinaryStatus::ACTIVE,
                    'acknowledged_at' => $today->subDays(9),
                    'employee_notes' => 'Saya memahami kesalahan ini dan berkomitmen untuk tidak mengulanginya',
                ]
            );
        }

        // 15. REKRUTMEN ATS (4 Lowongan + 14 Pelamar di Semua Tahapan)
        $jobPostingsData = [
            [
                'code' => 'JOB-2026-ENG-01',
                'title' => 'Senior Backend Engineer (Laravel & PostgreSQL)',
                'dept' => 'ENG',
                'pos' => 'POS-SDE',
                'type' => EmploymentStatus::PERMANENT,
                'slots' => 2,
                'min_sal' => 14000000,
                'max_sal' => 18000000,
                'req' => 'Min 4 tahun Laravel, PostgreSQL, Docker, Redis, dan microservices.',
                'desc' => 'Mengembangkan backend performa tinggi untuk sistem enterprise PeopleHub.',
            ],
            [
                'code' => 'JOB-2026-HRD-01',
                'title' => 'Human Capital Operations Officer',
                'dept' => 'HRD',
                'pos' => 'POS-HRO',
                'type' => EmploymentStatus::CONTRACT,
                'slots' => 1,
                'min_sal' => 8000000,
                'max_sal' => 10000000,
                'req' => 'Paham administrasi BPJS, PKWT sesuai PP 35/2021, dan sistem presensi.',
                'desc' => 'Menangani administrasi harian karyawan dan kepatuhan ketenagakerjaan.',
            ],
            [
                'code' => 'JOB-2026-ENG-02',
                'title' => 'Senior Frontend Engineer (React & TypeScript)',
                'dept' => 'ENG',
                'pos' => 'POS-FDE',
                'type' => EmploymentStatus::PERMANENT,
                'slots' => 2,
                'min_sal' => 12000000,
                'max_sal' => 16000000,
                'req' => 'Ahli React 18, TypeScript, Inertia.js, Tailwind CSS, dan aksesibilitas WCAG AA.',
                'desc' => 'Membangun antarmuka modern, cepat, dan responsif untuk platform PeopleHub.',
            ],
            [
                'code' => 'JOB-2026-FIN-01',
                'title' => 'Accounting & Tax Senior Specialist',
                'dept' => 'FIN',
                'pos' => 'POS-ACC',
                'type' => EmploymentStatus::PERMANENT,
                'slots' => 1,
                'min_sal' => 10000000,
                'max_sal' => 13500000,
                'req' => 'Memiliki Brevet AB, pengalaman rekonsiliasi PPh 21 TER, e-Faktur, dan audit.',
                'desc' => 'Bertanggung jawab atas laporan perpajakan dan rekonsiliasi keuangan.',
            ],
        ];

        $jobInstances = [];
        foreach ($jobPostingsData as $jpd) {
            $jobInstances[$jpd['code']] = JobPosting::firstOrCreate(
                ['job_code' => $jpd['code']],
                [
                    'company_id' => $company->id,
                    'department_id' => $deptMap[$jpd['dept']]->id,
                    'position_id' => $posMap[$jpd['pos']]->id,
                    'title' => $jpd['title'],
                    'employment_type' => $jpd['type'],
                    'slots' => $jpd['slots'],
                    'min_salary' => $jpd['min_sal'],
                    'max_salary' => $jpd['max_sal'],
                    'requirements' => $jpd['req'],
                    'job_description' => $jpd['desc'],
                    'status' => JobPostingStatus::PUBLISHED,
                    'published_at' => $today->subDays(20),
                ]
            );
        }

        $applicantSamples = [
            ['email' => 'irfan.maulana@gmail.com', 'job' => 'JOB-2026-ENG-01', 'name' => 'Irfan Maulana, S.Kom.', 'stage' => ApplicationStage::USER_INTERVIEW, 'sal' => 16000000, 'notes' => 'Skor tes teknis algoritma 92/100, arsitektur clean code'],
            ['email' => 'satria.wicaksono@yahoo.com', 'job' => 'JOB-2026-ENG-01', 'name' => 'Satria Wicaksono', 'stage' => ApplicationStage::OFFERING, 'sal' => 17000000, 'notes' => 'Offering letter tahap final dikirimkan ke kandidat'],
            ['email' => 'bagus.pamungkas@gmail.com', 'job' => 'JOB-2026-ENG-01', 'name' => 'Bagus Pamungkas', 'stage' => ApplicationStage::HR_INTERVIEW, 'sal' => 15000000, 'notes' => 'Komunikasi sangat baik, latar belakang SaaS fintech'],
            ['email' => 'nurul.azizah@gmail.com', 'job' => 'JOB-2026-ENG-01', 'name' => 'Nurul Azizah, M.T.', 'stage' => ApplicationStage::HIRED, 'sal' => 16500000, 'notes' => 'Kandidat menerima tawaran, join date 1 Desember 2026'],
            ['email' => 'taufiq.hidayat@outlook.com', 'job' => 'JOB-2026-ENG-01', 'name' => 'Taufiq Hidayat', 'stage' => ApplicationStage::REJECTED, 'sal' => 19000000, 'notes' => 'Ekspektasi gaji di atas budget maksimal dan belum menguasai PostgreSQL'],
            ['email' => 'anita.wijaya@gmail.com', 'job' => 'JOB-2026-HRD-01', 'name' => 'Anita Wijaya, S.Psi.', 'stage' => ApplicationStage::USER_INTERVIEW, 'sal' => 9000000, 'notes' => 'Pengalaman HR Generalist 3 tahun di industri manufaktur'],
            ['email' => 'clarissa.putri@gmail.com', 'job' => 'JOB-2026-HRD-01', 'name' => 'Clarissa Putri', 'stage' => ApplicationStage::SCREENING, 'sal' => 8500000, 'notes' => 'CV sesuai kualifikasi, menunggu jadwal interview'],
            ['email' => 'rendy.oktovian@gmail.com', 'job' => 'JOB-2026-HRD-01', 'name' => 'Rendy Oktovian', 'stage' => ApplicationStage::APPLIED, 'sal' => 8000000, 'notes' => 'Berkas baru masuk via portal karir PeopleHub'],
            ['email' => 'jessica.milenia@gmail.com', 'job' => 'JOB-2026-ENG-02', 'name' => 'Jessica Milenia', 'stage' => ApplicationStage::OFFERING, 'sal' => 14000000, 'notes' => 'Portofolio UI/UX dan kode React sangat rapi dan estetik'],
            ['email' => 'danu.hartanto@gmail.com', 'job' => 'JOB-2026-ENG-02', 'name' => 'Danu Hartanto', 'stage' => ApplicationStage::USER_INTERVIEW, 'sal' => 13000000, 'notes' => 'Live coding styling Tailwind CSS dan React State berjalan lancar'],
            ['email' => 'melati.sukma@gmail.com', 'job' => 'JOB-2026-ENG-02', 'name' => 'Melati Sukma', 'stage' => ApplicationStage::SCREENING, 'sal' => 12500000, 'notes' => 'Pengalaman frontend Next.js dan Tailwind 2.5 tahun'],
            ['email' => 'bambang.suryo@gmail.com', 'job' => 'JOB-2026-FIN-01', 'name' => 'Bambang Suryo, S.E., Ak.', 'stage' => ApplicationStage::USER_INTERVIEW, 'sal' => 12000000, 'notes' => 'Memiliki Brevet AB dan pengalaman audit KAP Big 4'],
            ['email' => 'silvia.handayani@gmail.com', 'job' => 'JOB-2026-FIN-01', 'name' => 'Silvia Handayani', 'stage' => ApplicationStage::HR_INTERVIEW, 'sal' => 11000000, 'notes' => 'Kompetensi pelaporan PPh 21 TER dan rekonsiliasi fiskal sangat kuat'],
            ['email' => 'andi.firmansyah@gmail.com', 'job' => 'JOB-2026-FIN-01', 'name' => 'Andi Firmansyah', 'stage' => ApplicationStage::REJECTED, 'sal' => 15000000, 'notes' => 'Pengalaman belum memenuhi standar minimal 3 tahun perpajakan korporat'],
        ];

        foreach ($applicantSamples as $app) {
            $jp = $jobInstances[$app['job']];
            JobApplication::firstOrCreate(
                ['email' => $app['email'], 'job_posting_id' => $jp->id],
                [
                    'applicant_name' => $app['name'],
                    'phone' => '+628' . rand(111111111, 999999999),
                    'resume_url' => 'resumes/sample-resume.pdf',
                    'current_stage' => $app['stage'],
                    'expected_salary' => $app['sal'],
                    'interview_notes' => $app['notes'],
                ]
            );
        }

        // 16. KONTRAK KERJA PKWT (8 Data Sesuai Regulasi PP 35/2021)
        $contractSamples = [
            ['emp_idx' => 8, 'no' => '001/PKWT/HRD/PH/I/2026', 'seq' => 1, 'start' => '2026-01-01', 'end' => '2026-12-31', 'sal' => 11000000, 'status' => ContractStatus::ACTIVE, 'notes' => 'Kontrak PKWT Tahap 1 sesuai PP No. 35/2021'],
            ['emp_idx' => 5, 'no' => '002/PKWT/HRD/PH/I/2026', 'seq' => 1, 'start' => '2026-01-01', 'end' => '2026-12-31', 'sal' => 8500000, 'status' => ContractStatus::ACTIVE, 'notes' => 'Kontrak PKWT Tahap 1 posisi HC Operations'],
            ['emp_idx' => 9, 'no' => '003/PKWT/HRD/PH/I/2025', 'seq' => 2, 'start' => '2025-01-01', 'end' => $today->addDays(28)->toDateString(), 'sal' => 9000000, 'status' => ContractStatus::ACTIVE, 'notes' => 'Kontrak PKWT Tahap 2 mendekati masa jatuh tempo (Perlu evaluasi perpanjangan)'],
            ['emp_idx' => 13, 'no' => '004/PKWT/HRD/PH/I/2025', 'seq' => 2, 'start' => '2025-02-01', 'end' => $today->addDays(15)->toDateString(), 'sal' => 8000000, 'status' => ContractStatus::ACTIVE, 'notes' => 'Kontrak PKWT Tahap 2 (Peringatan masa berakhir kontrak 15 hari)'],
            ['emp_idx' => 14, 'no' => '005/PKWT/HRD/PH/I/2026', 'seq' => 1, 'start' => '2026-03-01', 'end' => '2027-02-28', 'sal' => 7500000, 'status' => ContractStatus::ACTIVE, 'notes' => 'Kontrak PKWT Tahap 1 Staf Logistik'],
            ['emp_idx' => 16, 'no' => '006/PKWT/HRD/PH/I/2026', 'seq' => 1, 'start' => '2026-04-01', 'end' => '2027-03-31', 'sal' => 10500000, 'status' => ContractStatus::ACTIVE, 'notes' => 'Kontrak PKWT Frontend Developer'],
            ['emp_idx' => 17, 'no' => '007/PKWT/HRD/PH/I/2026', 'seq' => 1, 'start' => '2026-05-01', 'end' => '2027-04-30', 'sal' => 6500000, 'status' => ContractStatus::ACTIVE, 'notes' => 'Kontrak PKWT Staf Operasional'],
            ['emp_idx' => 19, 'no' => '008/PKWT/HRD/PH/I/2026', 'seq' => 1, 'start' => '2026-06-01', 'end' => '2027-05-31', 'sal' => 8500000, 'status' => ContractStatus::ACTIVE, 'notes' => 'Kontrak PKWT Frontend Developer'],
        ];

        foreach ($contractSamples as $cs) {
            $emp = $employeeInstances[$cs['emp_idx']];
            EmployeeContract::firstOrCreate(
                ['contract_number' => $cs['no']],
                [
                    'company_id' => $company->id,
                    'employee_id' => $emp->id,
                    'contract_type' => EmploymentStatus::CONTRACT,
                    'sequence_number' => $cs['seq'],
                    'start_date' => $cs['start'],
                    'end_date' => $cs['end'],
                    'base_salary' => $cs['sal'],
                    'status' => $cs['status'],
                    'compensation_amount' => $cs['sal'],
                    'notes' => $cs['notes'],
                ]
            );
        }

        // 17. CHECKLIST ONBOARDING & OFFBOARDING
        $templateOnboarding = ChecklistTemplate::firstOrCreate(
            ['title' => 'Serah Terima Laptop Kerja dan Akun Email', 'company_id' => $company->id],
            [
                'type' => ChecklistType::ONBOARDING,
                'category' => 'IT & Peralatan',
                'description' => 'Daftar serah terima kelengkapan administrasi dan aset karyawan baru',
                'is_required' => true,
                'default_role' => 'hr_admin',
                'order' => 1,
                'is_active' => true,
            ]
        );

        $templateOffboarding = ChecklistTemplate::firstOrCreate(
            ['title' => 'Pengembalian Aset Laptop dan Penutupan Akses Sistem', 'company_id' => $company->id],
            [
                'type' => ChecklistType::OFFBOARDING,
                'category' => 'IT & Keamanan',
                'description' => 'Prosedur pemutusan akses email, repositori git, dan penarikan laptop kerja',
                'is_required' => true,
                'default_role' => 'hr_admin',
                'order' => 1,
                'is_active' => true,
            ]
        );

        $checklistOn = EmployeeChecklist::firstOrCreate(
            ['employee_id' => $employeeInstances[9]->id, 'company_id' => $company->id, 'type' => ChecklistType::ONBOARDING],
            [
                'status' => 'in_progress',
                'initiated_by' => 2,
                'target_completion_date' => $today->addDays(7)->toDateString(),
            ]
        );

        EmployeeChecklistTask::firstOrCreate(
            ['employee_checklist_id' => $checklistOn->id, 'title' => 'Serah terima laptop kerja dan akun email kantor'],
            [
                'category' => 'IT & Peralatan',
                'description' => 'Laptop MacBook Pro dan akun Google Workspace',
                'is_required' => true,
                'status' => 'completed',
                'completed_by' => 2,
                'completed_at' => $today->subDays(1),
            ]
        );

        EmployeeChecklistTask::firstOrCreate(
            ['employee_checklist_id' => $checklistOn->id, 'title' => 'Pendaftaran BPJS Ketenagakerjaan dan Kesehatan'],
            [
                'category' => 'Administrasi HR',
                'description' => 'Pendaftaran nomor kepesertaan BPJS di SIPP Online',
                'is_required' => true,
                'status' => 'completed',
                'completed_by' => 2,
                'completed_at' => $today->subDays(2),
            ]
        );

        EmployeeChecklistTask::firstOrCreate(
            ['employee_checklist_id' => $checklistOn->id, 'title' => 'Briefing Budaya Perusahaan dan SOP Keselamatan Kerja'],
            [
                'category' => 'Kultur & SOP',
                'description' => 'Sesi tatap muka orientasi budaya kerja bersama HR Manager',
                'is_required' => true,
                'status' => 'pending',
                'completed_by' => null,
                'completed_at' => null,
            ]
        );

        $checklistOff = EmployeeChecklist::firstOrCreate(
            ['employee_id' => $employeeInstances[5]->id, 'company_id' => $company->id, 'type' => ChecklistType::OFFBOARDING],
            [
                'status' => 'completed',
                'initiated_by' => 2,
                'target_completion_date' => $today->subDays(10)->toDateString(),
            ]
        );

        EmployeeChecklistTask::firstOrCreate(
            ['employee_checklist_id' => $checklistOff->id, 'title' => 'Pengembalian laptop MacBook Pro dan inventaris kerja'],
            [
                'category' => 'IT & Keamanan',
                'description' => 'Laptop dan kartu akses telah diserahkan kembali ke HRD',
                'is_required' => true,
                'status' => 'completed',
                'completed_by' => 2,
                'completed_at' => $today->subDays(12),
            ]
        );

        $checklistOn2 = EmployeeChecklist::firstOrCreate(
            ['employee_id' => $employeeInstances[16]->id, 'company_id' => $company->id, 'type' => ChecklistType::ONBOARDING],
            [
                'status' => 'in_progress',
                'initiated_by' => 2,
                'target_completion_date' => $today->addDays(14)->toDateString(),
            ]
        );

        // 18. SURAT KETERANGAN KERJA (6 Surat Bervariasi)
        $letterSamples = [
            ['emp_idx' => 2, 'no' => '001/SK-AKTIF/HRD/PH/XI/2026', 'type' => LetterType::ACTIVE_EMPLOYMENT, 'purpose' => 'Persyaratan pengajuan KPR perumahan di Bank Mandiri', 'status' => LetterStatus::APPROVED],
            ['emp_idx' => 4, 'no' => '002/SK-AKTIF/HRD/PH/XI/2026', 'type' => LetterType::ACTIVE_EMPLOYMENT, 'purpose' => 'Pengajuan visa liburan ke Kedutaan Besar Jepang', 'status' => LetterStatus::APPROVED],
            ['emp_idx' => 5, 'no' => '003/PKL/HRD/PH/XI/2026', 'type' => LetterType::EXPERIENCE_PAKLARING, 'purpose' => 'Surat pengalaman kerja untuk arsip pribadi karyawan resign', 'status' => LetterStatus::APPROVED],
            ['emp_idx' => 7, 'no' => '004/SK-AKTIF/HRD/PH/XI/2026', 'type' => LetterType::ACTIVE_EMPLOYMENT, 'purpose' => 'Pembukaan buku rekening tabungan dan kartu kredit BCA', 'status' => LetterStatus::APPROVED],
            ['emp_idx' => 8, 'no' => '005/SK-AKTIF/HRD/PH/XI/2026', 'type' => LetterType::ACTIVE_EMPLOYMENT, 'purpose' => 'Permohonan KPR rumah subsidi BTN Syariah', 'status' => LetterStatus::PENDING],
            ['emp_idx' => 11, 'no' => '006/SK-AKTIF/HRD/PH/XI/2026', 'type' => LetterType::ACTIVE_EMPLOYMENT, 'purpose' => 'Pengajuan beasiswa pascasarjana Magister Manajemen', 'status' => LetterStatus::PENDING],
        ];

        foreach ($letterSamples as $ls) {
            $emp = $employeeInstances[$ls['emp_idx']];
            EmploymentLetter::firstOrCreate(
                ['letter_number' => $ls['no']],
                [
                    'company_id' => $company->id,
                    'employee_id' => $emp->id,
                    'letter_type' => $ls['type'],
                    'purpose' => $ls['purpose'],
                    'notes' => 'Diterbitkan secara resmi oleh Divisi Human Capital PeopleHub',
                    'issued_at' => $today->subDays(5)->toDateString(),
                    'signer_employee_id' => $employeeInstances[1]->id,
                    'signer_name' => 'Dewi Lestari',
                    'signer_position' => 'Human Capital Manager',
                    'approved_by' => $ls['status'] === LetterStatus::APPROVED ? 2 : null,
                    'approved_at' => $ls['status'] === LetterStatus::APPROVED ? $today->subDays(4) : null,
                    'status' => $ls['status'],
                ]
            );
        }

        // 19. HELPDESK & WBS ANONIM (6 Tiket Lengkap)
        $ticketSamples = [
            [
                'no' => 'TKT-2026-001',
                'emp_idx' => 2,
                'anon' => false,
                'alias' => null,
                'cat' => TicketCategory::FACILITY,
                'prio' => TicketPriority::MEDIUM,
                'status' => TicketStatus::RESOLVED,
                'sub' => 'Pendingin Ruangan (AC) Ruang Server Lt. 2 Kurang Dingin',
                'desc' => 'Suhu ruang server terdeteksi naik ke 26 derajat Celcius, mohon peremajaan freon AC.',
                'sol' => 'Teknisi servis AC telah membersihkan filter dan mengisi ulang freon. Suhu normal kembali di 19 derajat.',
            ],
            [
                'no' => 'TKT-2026-002',
                'emp_idx' => 4,
                'anon' => false,
                'alias' => null,
                'cat' => TicketCategory::FACILITY,
                'prio' => TicketPriority::HIGH,
                'status' => TicketStatus::ASSIGNED,
                'sub' => 'Kendala Koneksi VPN Kantor untuk Akses Database Staging',
                'desc' => 'Sertifikat SSL VPN OpenVPN gagal handshake sejak pembaruan sistem operasi.',
                'sol' => null,
            ],
            [
                'no' => 'TKT-2026-003',
                'emp_idx' => 6,
                'anon' => false,
                'alias' => null,
                'cat' => TicketCategory::PAYROLL_BENEFIT,
                'prio' => TicketPriority::HIGH,
                'status' => TicketStatus::SUBMITTED,
                'sub' => 'Pertanyaan Perhitungan PPh 21 TER pada Slip Gaji Bulan Lalu',
                'desc' => 'Mohon penjelasan mengenai simulasi persentase tarif efektif TER kelompok K/1.',
                'sol' => null,
            ],
            [
                'no' => 'TKT-2026-004',
                'emp_idx' => 8,
                'anon' => false,
                'alias' => null,
                'cat' => TicketCategory::FACILITY,
                'prio' => TicketPriority::LOW,
                'status' => TicketStatus::RESOLVED,
                'sub' => 'Permintaan Pergantian Kursi Kerja Ergonomis',
                'desc' => 'Hidrolik kursi kerja di meja nomor 14 sudah tidak bisa diatur ketinggiannya.',
                'sol' => 'Kursi lama telah diganti dengan unit baru dari logistik umum pada tanggal 18 November.',
            ],
            [
                'no' => 'WBS-2026-001',
                'emp_idx' => null,
                'anon' => true,
                'alias' => 'Whistleblower WBS #402',
                'cat' => TicketCategory::HARASSMENT_BULLYING,
                'prio' => TicketPriority::HIGH,
                'status' => TicketStatus::IN_INVESTIGATION,
                'sub' => 'Laporan Dugaan Tindakan Perundungan Verbal di Jam Lembur',
                'desc' => 'Terdapat indikasi perlakuan intimidasi verbal terhadap staf junior saat bekerja shift malam di operasional.',
                'sol' => null,
            ],
            [
                'no' => 'WBS-2026-002',
                'emp_idx' => null,
                'anon' => true,
                'alias' => 'Whistleblower WBS #515',
                'cat' => TicketCategory::FRAUD_ETHICS,
                'prio' => TicketPriority::URGENT,
                'status' => TicketStatus::IN_INVESTIGATION,
                'sub' => 'Dugaan Konflik Kepentingan pada Pemilihan Vendor Pengadaan Perangkat',
                'desc' => 'Adanya indikasi penunjukkan vendor perangkat IT tanpa melalui tender terbuka yang sesuai SOP pengadaan.',
                'sol' => null,
            ],
        ];

        foreach ($ticketSamples as $tk) {
            $emp = $tk['emp_idx'] !== null ? $employeeInstances[$tk['emp_idx']] : null;
            HelpdeskTicket::firstOrCreate(
                ['ticket_number' => $tk['no']],
                [
                    'employee_id' => $emp?->id,
                    'is_anonymous' => $tk['anon'],
                    'reporter_name_alias' => $tk['alias'],
                    'category' => $tk['cat'],
                    'priority' => $tk['prio'],
                    'status' => $tk['status'],
                    'subject' => $tk['sub'],
                    'description' => $tk['desc'],
                    'sla_due_at' => $today->addDays(2),
                    'assigned_to' => 2,
                    'resolved_at' => $tk['sol'] ? $today->subDays(2) : null,
                    'resolved_by' => $tk['sol'] ? 2 : null,
                    'resolution_notes' => $tk['sol'],
                ]
            );
        }

        // 20. SURVEI KEPUASAN & eNPS (2 Survei + Respon Masif)
        $survey1 = Survey::firstOrCreate(
            ['title' => 'Survei Kepuasan Kerja & Keterikatan Staf Q4 2026'],
            [
                'type' => SurveyType::ENGAGEMENT,
                'description' => 'Survei berkala untuk mengukur kenyamanan kerja dan skor Employee Net Promoter Score',
                'is_anonymous' => true,
                'start_date' => $today->subDays(15)->toDateString(),
                'end_date' => $today->addDays(15)->toDateString(),
                'status' => SurveyStatus::PUBLISHED,
                'created_by' => 2,
            ]
        );

        $qEnps = SurveyQuestion::firstOrCreate(
            ['survey_id' => $survey1->id, 'question_text' => 'Seberapa besar kemungkinan Anda merekomendasikan PeopleHub kepada rekan Anda?'],
            [
                'question_type' => QuestionType::SCALE_0_10,
                'order_index' => 1,
                'is_required' => true,
            ]
        );

        $qRole = SurveyQuestion::firstOrCreate(
            ['survey_id' => $survey1->id, 'question_text' => 'Saya memahami dengan jelas tanggung jawab dan target kerja saya.'],
            [
                'question_type' => QuestionType::SCALE_1_5,
                'order_index' => 2,
                'is_required' => true,
            ]
        );

        $survey2 = Survey::firstOrCreate(
            ['title' => 'Pulse Survey: Evaluasi Kebijakan Kerja Fleksibel & Kesejahteraan'],
            [
                'type' => SurveyType::PULSE,
                'description' => 'Survei kilat mengenai efektivitas fasilitas kerja hibrida dan kenyamanan jam kerja',
                'is_anonymous' => true,
                'start_date' => $today->subDays(5)->toDateString(),
                'end_date' => $today->addDays(25)->toDateString(),
                'status' => SurveyStatus::PUBLISHED,
                'created_by' => 2,
            ]
        );

        $qPulse = SurveyQuestion::firstOrCreate(
            ['survey_id' => $survey2->id, 'question_text' => 'Kombinasi kerja hibrida saat ini mendukung produktivitas dan keseimbangan hidup saya.'],
            [
                'question_type' => QuestionType::SCALE_1_5,
                'order_index' => 1,
                'is_required' => true,
            ]
        );

        // 18 Respon dummy untuk Survey 1
        for ($s = 0; $s < 18; $s++) {
            $respHash = hash('sha256', "survey1-{$survey1->id}-emp-{$s}-peoplehub");
            $response = SurveyResponse::firstOrCreate(
                ['survey_id' => $survey1->id, 'submission_hash' => $respHash],
                [
                    'employee_id' => null,
                    'submitted_at' => $today->subDays(rand(1, 10)),
                ]
            );

            SurveyAnswer::firstOrCreate(
                ['survey_response_id' => $response->id, 'survey_question_id' => $qEnps->id],
                ['rating_value' => $s < 14 ? 9 : ($s < 16 ? 8 : 7)]
            );

            SurveyAnswer::firstOrCreate(
                ['survey_response_id' => $response->id, 'survey_question_id' => $qRole->id],
                ['rating_value' => rand(4, 5)]
            );
        }

        // 12 Respon dummy untuk Survey 2
        for ($s2 = 0; $s2 < 12; $s2++) {
            $respHash2 = hash('sha256', "survey2-{$survey2->id}-emp-{$s2}-peoplehub");
            $resp2 = SurveyResponse::firstOrCreate(
                ['survey_id' => $survey2->id, 'submission_hash' => $respHash2],
                [
                    'employee_id' => null,
                    'submitted_at' => $today->subDays(rand(1, 4)),
                ]
            );

            SurveyAnswer::firstOrCreate(
                ['survey_response_id' => $resp2->id, 'survey_question_id' => $qPulse->id],
                ['rating_value' => rand(4, 5)]
            );
        }

        // 21. EXIT INTERVIEWS (3 Wawancara Resign Realistis)
        $exitSamples = [
            [
                'emp_idx' => 5,
                'reason' => ExitReason::CAREER_GROWTH,
                'dest' => 'Tech Multinasional Indonesia',
                'pos' => 'Senior People Partner Lead',
                'pct' => 35,
                'status' => ExitInterviewStatus::COMPLETED,
                'notes' => 'Karyawan berkinerja baik, perpisahan berlangsung secara kondusif dan profesional',
            ],
            [
                'emp_idx' => 9,
                'reason' => ExitReason::RELOCATION_PERSONAL,
                'dest' => 'Wirausaha Keluarga di Surabaya',
                'pos' => 'Pemilik Usaha',
                'pct' => 0,
                'status' => ExitInterviewStatus::COMPLETED,
                'notes' => 'Pindah domisili mengikuti penugasan keluarga di Jawa Timur',
            ],
            [
                'emp_idx' => 13,
                'reason' => ExitReason::FURTHER_EDUCATION,
                'dest' => 'Institut Teknologi Bandung (ITB)',
                'pos' => 'Mahasiswa Pascasarjana Magister Informatika',
                'pct' => 0,
                'status' => ExitInterviewStatus::SCHEDULED,
                'notes' => 'Melanjutkan studi beasiswa magister',
            ],
        ];

        foreach ($exitSamples as $ex) {
            $emp = $employeeInstances[$ex['emp_idx']];
            ExitInterview::firstOrCreate(
                ['employee_id' => $emp->id, 'company_id' => $company->id],
                [
                    'interviewer_id' => 2,
                    'status' => $ex['status'],
                    'primary_reason' => $ex['reason'],
                    'interview_date' => $today->subDays(15)->toDateString(),
                    'scheduled_at' => $today->subDays(15),
                    'destination_company' => $ex['dest'],
                    'new_position' => $ex['pos'],
                    'new_salary_increase_pct' => $ex['pct'],
                    'rating_role_clarity' => 5,
                    'rating_work_environment' => 4,
                    'rating_direct_supervisor' => 5,
                    'rating_compensation' => 4,
                    'rating_career_opportunity' => 3,
                    'rating_overall_experience' => 4,
                    'would_recommend' => true,
                    'willing_to_rejoin' => true,
                    'reason_details' => 'Melanjutkan aspirasi karir dan pengembangan diri',
                    'best_experience' => 'Budaya kerja suportif, transparan, dan teknologi HRIS PeopleHub yang modern',
                    'improvement_suggestions' => 'Dapat diperluas program rotasi antar departemen secara berkala',
                    'hr_interview_notes' => $ex['notes'],
                    'turnover_risk_mitigation' => 'Mempersiapkan regenerasi posisi dengan menunjuk talenta internal pengganti',
                    'is_preventable' => true,
                    'completed_at' => $ex['status'] === ExitInterviewStatus::COMPLETED ? $today->subDays(15) : null,
                ]
            );
        }

        // 22. PENGUMUMAN PERUSAHAAN (4 Pengumuman Lengkap)
        $announcementSamples = [
            [
                'title' => 'Pembaruan Kebijakan Klaim Biaya Kesehatan dan Operasional 2026',
                'content' => 'Manajemen memberlakukan pembaruan plafon rawat jalan dan percepatan SLA persetujuan klaim reimbursement menjadi maksimal 3 hari kerja.',
                'sub_days' => 10,
            ],
            [
                'title' => 'Pelaksanaan Town Hall Meeting & Paparan Kinerja Akhir Tahun 2026',
                'content' => 'Seluruh karyawan diundang menghadiri Town Hall Meeting virtual & tatap muka pada Jumat, 12 Desember 2026 pukul 14:00 WIB.',
                'sub_days' => 5,
            ],
            [
                'title' => 'Jadwal Libur Resmi Nasional dan Cuti Bersama Idul Fitri 1447 H',
                'content' => 'Sesuai SKB 3 Menteri, operasional kantor akan diliburkan mulai 20 hingga 25 Maret 2026. Mohon tim shift menyusun roster operasional.',
                'sub_days' => 2,
            ],
            [
                'title' => 'Program Bantuan Sertifikasi Kompetensi Profesional Divisi Teknologi & Finance',
                'content' => 'Divisi Human Capital membuka pendaftaran gelombang pertama reimbursement biaya sertifikasi profesional bersertifikat resmi.',
                'sub_days' => 1,
            ],
        ];

        foreach ($announcementSamples as $ann) {
            Announcement::firstOrCreate(
                ['title' => $ann['title']],
                [
                    'content' => $ann['content'],
                    'company_id' => $company->id,
                    'created_by' => 2,
                    'published_at' => $today->subDays($ann['sub_days']),
                ]
            );
        }

        // 23. AUDIT LOG KEAMANAN
        AuditActivity::firstOrCreate(
            ['event' => 'seeder.comprehensive_data_sync'],
            [
                'log_name' => 'default',
                'description' => 'Sync all 55 modules with massive realistic Indonesian enterprise data',
                'subject_type' => 'App\\Models\\User',
                'subject_id' => 1,
                'causer_type' => 'App\\Models\\User',
                'causer_id' => 1,
                'properties' => ['action' => 'Comprehensive enterprise dummy data seeding'],
            ]
        );
    }
}
