<?php

namespace App\Domain\Audit\Actions;

use App\Domain\Audit\Models\AuditActivity;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportAuditLogCsvAction
{
    public function execute(array $filters = []): StreamedResponse
    {
        $filename = 'audit_logs_' . date('Ymd_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($filters) {
            $handle = fopen('php://output', 'w');

            // UTF-8 BOM for Excel compatibility
            fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));

            // CSV Columns Header
            fputcsv($handle, [
                'ID',
                'Waktu (UTC/Server)',
                'Kategori',
                'Tingkat Severity',
                'Aksi / Event',
                'Pengguna (Aktor)',
                'Email Aktor',
                'Alamat IP',
                'Perangkat / Browser',
                'Deskripsi Aktivitas',
            ]);

            AuditActivity::query()
                ->filter($filters)
                ->with(['causer', 'subject'])
                ->orderBy('id', 'desc')
                ->chunk(250, function ($logs) use ($handle) {
                    foreach ($logs as $log) {
                        fputcsv($handle, [
                            $log->id,
                            $log->created_at?->format('Y-m-d H:i:s'),
                            $log->log_name ?? 'default',
                            strtoupper($log->getSeverity()),
                            $log->event ?? '-',
                            $log->causer?->name ?? 'Sistem / Anonim',
                            $log->causer?->email ?? '-',
                            $log->getIpAddress() ?? '-',
                            $log->getUserAgent() ?? '-',
                            $log->description,
                        ]);
                    }
                });

            fclose($handle);
        }, 200, $headers);
    }
}
