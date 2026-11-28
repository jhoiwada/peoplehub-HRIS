<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Analytics\Services\HRAnalyticsService;
use App\Domain\Organization\Models\Company;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class HRAnalyticsController extends Controller
{
    public function __construct(
        protected HRAnalyticsService $analyticsService
    ) {}

    public function index(Request $request): Response
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki hak akses untuk melihat Analitik HR.');
        }

        $year = (int) $request->input('year', CarbonImmutable::now()->year);
        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $analytics = $this->analyticsService->getAnalyticsData($companyId, $year);

        return Inertia::render('Analytics/Index', [
            'analytics' => $analytics,
            'filters' => [
                'year' => $year,
            ],
            'availableYears' => range(CarbonImmutable::now()->year, CarbonImmutable::now()->year - 4),
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user->hasRole('super_admin');
        $isHrAdmin = $user->hasRole('hr_admin') || $user->can('employee.manage');

        if (! ($isSuperAdmin || $isHrAdmin)) {
            abort(403, 'Anda tidak memiliki hak akses untuk mengunduh laporan analitik.');
        }

        $type = (string) $request->input('type', 'turnover');
        $year = (int) $request->input('year', CarbonImmutable::now()->year);
        $companyId = $user->employee?->company_id ?? Company::first()?->id;

        $filename = sprintf('laporan-analitik-%s-%d.csv', $type, $year);

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => sprintf('attachment; filename="%s"', $filename),
        ];

        return response()->stream(function () use ($type, $companyId, $year) {
            $handle = fopen('php://output', 'w');
            if ($handle === false) {
                return;
            }

            // UTF-8 BOM for Excel compatibility
            fwrite($handle, "\xEF\xBB\xBF");

            if ($type === 'turnover') {
                fputcsv($handle, ['Bulan', 'Karyawan Masuk', 'Karyawan Keluar', 'Karyawan Aktif Akhir Bulan', 'Turnover Rate (%)']);
                $trends = $this->analyticsService->getTurnoverTrends($companyId, $year);
                foreach ($trends as $t) {
                    fputcsv($handle, [
                        $t['month_name'],
                        $t['joined'],
                        $t['left'],
                        $t['active'],
                        $t['rate'].'%',
                    ]);
                }
            } elseif ($type === 'departments') {
                fputcsv($handle, ['Kode Divisi', 'Nama Divisi', 'Karyawan Aktif', 'Karyawan Masuk (Tahun Ini)', 'Karyawan Keluar (Tahun Ini)', 'Turnover Rate (%)']);
                $departments = $this->analyticsService->getDepartmentBreakdown($companyId, $year);
                foreach ($departments as $d) {
                    fputcsv($handle, [
                        $d['code'],
                        $d['name'],
                        $d['active_count'],
                        $d['joined_count'],
                        $d['left_count'],
                        $d['turnover_rate'].'%',
                    ]);
                }
            } else {
                // Demographics
                fputcsv($handle, ['Kategori', 'Sub Kategori', 'Jumlah', 'Persentase']);
                $demo = $this->analyticsService->getDemographics($companyId);
                $total = max(1, $demo['total_active']);

                fputcsv($handle, ['Gender', 'Laki-laki', $demo['gender']['counts']['male'], $demo['gender']['percentages']['male'].'%']);
                fputcsv($handle, ['Gender', 'Perempuan', $demo['gender']['counts']['female'], $demo['gender']['percentages']['female'].'%']);

                foreach ($demo['age_distribution'] as $age => $cnt) {
                    $pct = round(($cnt / $total) * 100, 1);
                    fputcsv($handle, ['Rentang Usia', $age.' tahun', $cnt, $pct.'%']);
                }

                foreach ($demo['contract_status'] as $status => $cnt) {
                    $pct = round(($cnt / $total) * 100, 1);
                    fputcsv($handle, ['Status Kerja', ucfirst($status), $cnt, $pct.'%']);
                }

                foreach ($demo['tenure_distribution'] as $tenure => $cnt) {
                    $pct = round(($cnt / $total) * 100, 1);
                    fputcsv($handle, ['Masa Kerja', $tenure, $cnt, $pct.'%']);
                }
            }

            fclose($handle);
        }, 200, $headers);
    }
}
