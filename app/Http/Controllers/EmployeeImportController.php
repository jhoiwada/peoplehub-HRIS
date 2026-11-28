<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Employee\Actions\ImportEmployeesAction;
use App\Domain\Employee\Enums\ImportStatus;
use App\Domain\Employee\Models\ImportLog;
use App\Domain\Organization\Models\Company;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EmployeeImportController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki hak untuk mengakses riwayat import karyawan.');
        }

        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $logs = ImportLog::with('user')
            ->when(! $isSuperAdmin && $companyId, fn ($q) => $q->where('company_id', $companyId))
            ->orderByDesc('created_at')
            ->paginate(15)
            ->through(fn (ImportLog $l) => [
                'id' => $l->id,
                'uuid' => $l->uuid,
                'filename' => $l->filename,
                'total_rows' => $l->total_rows,
                'successful_rows' => $l->successful_rows,
                'failed_rows' => $l->failed_rows,
                'status' => $l->status->value,
                'status_label' => $l->status->label(),
                'status_variant' => $l->status->badgeVariant(),
                'uploader_name' => $l->user?->name ?? 'Sistem',
                'errors_count' => is_array($l->errors_json) ? count($l->errors_json) : 0,
                'created_at' => $l->created_at->format('d M Y, H:i'),
            ]);

        return Inertia::render('Employees/Import/Index', [
            'logs' => $logs,
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki hak untuk mengimpor data karyawan.');
        }

        return Inertia::render('Employees/Import/Create');
    }

    public function store(Request $request, ImportEmployeesAction $action): RedirectResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki wewenang untuk mengimpor karyawan.');
        }

        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:10240'],
        ], [
            'file.required' => 'Berkas CSV karyawan wajib diunggah.',
            'file.mimes' => 'Format berkas harus berupa CSV (.csv atau .txt).',
            'file.max' => 'Ukuran berkas maksimal 10MB.',
        ]);

        $company = $user->employee?->company ?? Company::first();
        if (! $company) {
            return redirect()->back()->with('error', 'Perusahaan tidak ditemukan pada akun Anda.');
        }

        $file = $request->file('file');
        $originalFilename = $file->getClientOriginalName();
        $realPath = $file->getRealPath();

        $log = $action->execute($realPath, $company, $user, $originalFilename);

        if ($log->status === ImportStatus::COMPLETED && $log->failed_rows === 0) {
            return redirect()->route('employees.import.index')
                ->with('success', "Berhasil mengimpor {$log->successful_rows} data karyawan secara massal.");
        }

        if ($log->successful_rows > 0) {
            return redirect()->route('employees.import.show', $log->uuid)
                ->with('warning', "Import selesai dengan catatan: {$log->successful_rows} berhasil, {$log->failed_rows} baris gagal divalidasi.");
        }

        return redirect()->route('employees.import.show', $log->uuid)
            ->with('error', "Import gagal: seluruh baris ({$log->failed_rows}) tidak memenuhi kriteria validasi.");
    }

    public function show(ImportLog $importLog, Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki wewenang untuk melihat log import ini.');
        }

        $importLog->load(['user', 'company']);

        return Inertia::render('Employees/Import/Show', [
            'log' => [
                'id' => $importLog->id,
                'uuid' => $importLog->uuid,
                'filename' => $importLog->filename,
                'company_name' => $importLog->company->name ?? '-',
                'uploader_name' => $importLog->user?->name ?? 'Sistem',
                'total_rows' => $importLog->total_rows,
                'successful_rows' => $importLog->successful_rows,
                'failed_rows' => $importLog->failed_rows,
                'status' => $importLog->status->value,
                'status_label' => $importLog->status->label(),
                'status_variant' => $importLog->status->badgeVariant(),
                'errors' => $importLog->errors_json ?? [],
                'created_at' => $importLog->created_at->format('d M Y, H:i:s'),
            ],
        ]);
    }

    public function template(): StreamedResponse
    {
        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="template_import_karyawan_peoplehub.csv"',
        ];

        return response()->stream(function () {
            $handle = fopen('php://output', 'w');

            // Add UTF-8 BOM so Excel opens it with proper encoding
            fwrite($handle, "\xEF\xBB\xBF");

            $columns = [
                'employee_number',
                'full_name',
                'nickname',
                'gender',
                'birth_place',
                'birth_date',
                'national_id',
                'tax_id',
                'ptkp_status',
                'email_work',
                'email_personal',
                'phone',
                'employment_status',
                'join_date',
                'branch_code',
                'department_code',
                'position_code',
                'manager_employee_number',
                'bank_name',
                'bank_account_no',
                'bank_account_name',
                'bpjs_health_no',
                'bpjs_employment_no',
            ];

            fputcsv($handle, $columns);

            $sample1 = [
                'EMP-001',
                'Budi Santoso',
                'Budi',
                'Laki-laki',
                'Jakarta',
                '1990-05-15',
                '3171011505900001',
                '09.254.123.4-012.000',
                'K/1',
                'budi.santoso@example.com',
                'budi.personal@gmail.com',
                '081234567890',
                'tetap',
                '2022-01-10',
                'JKT-01',
                'ENG',
                'POS-SE',
                '',
                'BCA',
                '1234567890',
                'Budi Santoso',
                '0001234567891',
                '98765432101',
            ];

            $sample2 = [
                'EMP-002',
                'Siti Rahmawati',
                'Siti',
                'Perempuan',
                'Bandung',
                '1994-08-22',
                '3273012208940002',
                '08.123.456.7-013.000',
                'TK/0',
                'siti.rahma@example.com',
                'siti.personal@gmail.com',
                '081987654321',
                'kontrak',
                '2023-03-01',
                'JKT-01',
                'HRD',
                'HR-MGR',
                'EMP-001',
                'Bank Mandiri',
                '1370012345678',
                'Siti Rahmawati',
                '0001234567892',
                '98765432102',
            ];

            fputcsv($handle, $sample1);
            fputcsv($handle, $sample2);

            fclose($handle);
        }, 200, $headers);
    }
}
