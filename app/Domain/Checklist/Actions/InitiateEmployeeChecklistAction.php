<?php

declare(strict_types=1);

namespace App\Domain\Checklist\Actions;

use App\Domain\Checklist\Enums\ChecklistStatus;
use App\Domain\Checklist\Enums\ChecklistType;
use App\Domain\Checklist\Enums\TaskStatus;
use App\Domain\Checklist\Models\ChecklistTemplate;
use App\Domain\Checklist\Models\EmployeeChecklist;
use App\Domain\Checklist\Models\EmployeeChecklistTask;
use App\Domain\Employee\Models\Employee;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InitiateEmployeeChecklistAction
{
    public function execute(
        Employee $employee,
        ChecklistType $type,
        User $initiator,
        ?string $targetCompletionDate = null,
        ?string $notes = null
    ): EmployeeChecklist {
        $hasActive = EmployeeChecklist::where('employee_id', $employee->id)
            ->where('type', $type)
            ->where('status', ChecklistStatus::IN_PROGRESS)
            ->exists();

        if ($hasActive) {
            throw ValidationException::withMessages([
                'type' => "Karyawan {$employee->full_name} masih memiliki alur {$type->label()} yang sedang berjalan.",
            ]);
        }

        $this->ensureDefaultTemplatesExist($employee->company_id, $type);

        $templates = ChecklistTemplate::where('company_id', $employee->company_id)
            ->where('type', $type)
            ->where('is_active', true)
            ->orderBy('order')
            ->get();

        return DB::transaction(function () use ($employee, $type, $initiator, $targetCompletionDate, $notes, $templates) {
            $checklist = EmployeeChecklist::create([
                'company_id' => $employee->company_id,
                'employee_id' => $employee->id,
                'type' => $type,
                'status' => ChecklistStatus::IN_PROGRESS,
                'initiated_by' => $initiator->id,
                'target_completion_date' => $targetCompletionDate ? CarbonImmutable::parse($targetCompletionDate)->toDateString() : null,
                'notes' => $notes ? trim($notes) : null,
            ]);

            foreach ($templates as $tmpl) {
                EmployeeChecklistTask::create([
                    'employee_checklist_id' => $checklist->id,
                    'category' => $tmpl->category,
                    'title' => $tmpl->title,
                    'description' => $tmpl->description,
                    'is_required' => $tmpl->is_required,
                    'status' => TaskStatus::PENDING,
                    'order' => $tmpl->order,
                ]);
            }

            return $checklist->fresh(['employee', 'tasks', 'initiator']);
        });
    }

    private function ensureDefaultTemplatesExist(int $companyId, ChecklistType $type): void
    {
        $count = ChecklistTemplate::where('company_id', $companyId)
            ->where('type', $type)
            ->count();

        if ($count > 0) {
            return;
        }

        $defaults = $type === ChecklistType::ONBOARDING
            ? $this->getOnboardingDefaults()
            : $this->getOffboardingDefaults();

        foreach ($defaults as $idx => $d) {
            ChecklistTemplate::create([
                'company_id' => $companyId,
                'type' => $type,
                'category' => $d['category'],
                'title' => $d['title'],
                'description' => $d['description'] ?? null,
                'is_required' => $d['is_required'] ?? true,
                'default_role' => $d['default_role'] ?? 'hr_admin',
                'order' => $idx + 1,
                'is_active' => true,
            ]);
        }
    }

    private function getOnboardingDefaults(): array
    {
        return [
            [
                'category' => 'IT & Fasilitas',
                'title' => 'Pembuatan Akun Email Korporat & Akses SSO',
                'description' => 'Siapkan akun email kerja resmi di Google Workspace / Microsoft 365 serta akses portal PeopleHub.',
                'is_required' => true,
            ],
            [
                'category' => 'IT & Fasilitas',
                'title' => 'Penyerahan Laptop & Aksesori Kerja',
                'description' => 'Serah terima unit laptop, charger, mouse, dan headset kerja disertai tanda tangan berita acara.',
                'is_required' => true,
            ],
            [
                'category' => 'HR & Legal',
                'title' => 'Penandatanganan Perjanjian Kerja (PKWT/PKWTT)',
                'description' => 'Penandatanganan dokumen legal kontrak kerja, pakta integritas, dan NDA kerahasiaan data.',
                'is_required' => true,
            ],
            [
                'category' => 'HR & Legal',
                'title' => 'Pendaftaran BPJS Kesehatan & Ketenagakerjaan',
                'description' => 'Mendaftarkan NIK karyawan ke portal SIPP BPJS Ketenagakerjaan dan e-DABU BPJS Kesehatan.',
                'is_required' => true,
            ],
            [
                'category' => 'Keuangan & Payroll',
                'title' => 'Pendaftaran Rekening Bank Payroll',
                'description' => 'Verifikasi nomor rekening bank aktif atas nama karyawan untuk penyaluran gaji bulanan.',
                'is_required' => true,
            ],
            [
                'category' => 'Tim & Operasional',
                'title' => 'Pengenalan Tim Kerja & Penunjukan Buddy',
                'description' => 'Sesi perkenalan dengan rekan tim kerja, atasan langsung, dan penunjukan mentor / buddy masa percobaan.',
                'is_required' => false,
            ],
        ];
    }

    private function getOffboardingDefaults(): array
    {
        return [
            [
                'category' => 'Pekerjaan & Handover',
                'title' => 'Penyelesaian Berita Acara Serah Terima Pekerjaan (Handover)',
                'description' => 'Dokumentasi handover proyek, dokumen kerja, dan pendelegasian wewenang kepada PIC pengganti.',
                'is_required' => true,
            ],
            [
                'category' => 'IT & Fasilitas',
                'title' => 'Pengembalian Laptop, ID Card, & Aset Kantor',
                'description' => 'Pengecekan kondisi fisik laptop inventaris, charger, access card gedung, dan kunci loker.',
                'is_required' => true,
            ],
            [
                'category' => 'IT & Fasilitas',
                'title' => 'Penonaktifan Akun Email, VPN, & Akses Server',
                'description' => 'Pencabutan seluruh kredensial akses email perusahaan, repo source code, database, dan VPN.',
                'is_required' => true,
            ],
            [
                'category' => 'HR & Legal',
                'title' => 'Sesi Exit Interview',
                'description' => 'Wawancara akhir masa kerja untuk mengumpulkan masukan dan evaluasi budaya perusahaan.',
                'is_required' => false,
            ],
            [
                'category' => 'Keuangan & Payroll',
                'title' => 'Perhitungan Final Settlement (Sisa Gaji & Kompensasi Cuti)',
                'description' => 'Penyelesaian hak keuangan terakhir termasuk kompensasi sisa saldo cuti dan penerbitan bukti potong pajak.',
                'is_required' => true,
            ],
            [
                'category' => 'HR & Legal',
                'title' => 'Penerbitan Surat Pengalaman Kerja (Paklaring)',
                'description' => 'Menyerahkan surat keterangan resmi pengalaman kerja kepada karyawan yang bersangkutan.',
                'is_required' => true,
            ],
        ];
    }
}
