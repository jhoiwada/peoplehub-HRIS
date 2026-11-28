<?php

declare(strict_types=1);

namespace App\Domain\Performance\Actions;

use App\Domain\Employee\Models\Employee;
use App\Domain\Performance\Enums\AppraisalStatus;
use App\Domain\Performance\Models\AppraisalKpiItem;
use App\Domain\Performance\Models\AppraisalPeriod;
use App\Domain\Performance\Models\PerformanceAppraisal;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InitiateEmployeeAppraisalAction
{
    public const DEFAULT_KPIS = [
        [
            'title' => 'Pencapaian Target Kerja & Tanggung Jawab Utama',
            'description' => 'Menyelesaikan seluruh target output pekerjaan sesuai deskripsi posisi dengan kualitas tinggi dan tepat waktu.',
            'weight' => 40,
            'target' => '100% target sprint/quarterly tercapai',
        ],
        [
            'title' => 'Kualitas Kerja, Akurasi & Ketelitian',
            'description' => 'Meminimalisir kesalahan kerja, mematuhi SOP perusahaan, serta menerapkan standar kontrol mutu yang ketat.',
            'weight' => 25,
            'target' => 'Tingkat revisi / bug di bawah ambang batas standar',
        ],
        [
            'title' => 'Inisiatif, Kolaborasi Tim & Kepemimpinan',
            'description' => 'Proaktif memberikan solusi, mendukung anggota tim, dan berkontribusi positif pada iklim kerja korporat.',
            'weight' => 20,
            'target' => 'Umpan balik 360 tim positif dan proaktif',
        ],
        [
            'title' => 'Kedisiplinan, Kehadiran & Tata Nilai Perusahaan',
            'description' => 'Tingkat kepatuhan jam kerja, presensi absensi, dan integritas etika profesional kerja.',
            'weight' => 15,
            'target' => 'Tingkat kehadiran minimum 95% tanpa pelanggaran etika',
        ],
    ];

    public function execute(
        AppraisalPeriod $period,
        Employee $employee,
        ?Employee $manager = null,
        ?array $customKpis = null
    ): PerformanceAppraisal {
        $exists = PerformanceAppraisal::where('period_id', $period->id)
            ->where('employee_id', $employee->id)
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'employee_id' => 'Karyawan ini sudah memiliki lembar penilaian pada periode ini.',
            ]);
        }

        return DB::transaction(function () use ($period, $employee, $manager, $customKpis) {
            $managerId = $manager?->id ?? $employee->manager_id;

            $appraisal = PerformanceAppraisal::create([
                'company_id' => $employee->company_id,
                'period_id' => $period->id,
                'employee_id' => $employee->id,
                'manager_id' => $managerId,
                'status' => AppraisalStatus::SELF_REVIEW,
            ]);

            $kpiList = $customKpis ?? self::DEFAULT_KPIS;
            foreach ($kpiList as $kpi) {
                AppraisalKpiItem::create([
                    'appraisal_id' => $appraisal->id,
                    'title' => $kpi['title'],
                    'description' => $kpi['description'] ?? null,
                    'weight' => (int) ($kpi['weight'] ?? 25),
                    'target' => $kpi['target'] ?? null,
                ]);
            }

            return $appraisal->fresh(['kpiItems', 'employee', 'manager', 'period']);
        });
    }
}
