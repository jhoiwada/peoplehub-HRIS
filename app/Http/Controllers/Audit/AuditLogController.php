<?php

namespace App\Http\Controllers\Audit;

use App\Domain\Audit\Actions\ExportAuditLogCsvAction;
use App\Domain\Audit\Enums\AuditLogName;
use App\Domain\Audit\Enums\AuditSeverity;
use App\Domain\Audit\Models\AuditActivity;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AuditLogController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        if (! $user->hasAnyRole(['super_admin', 'hr_admin'])) {
            abort(403, 'Akses ditolak. Hanya HR Administrator dan Super Administrator yang berwenang mengakses log audit.');
        }

        $filters = $request->only(['log_name', 'event', 'severity', 'search', 'start_date', 'end_date']);

        $logs = AuditActivity::query()
            ->filter($filters)
            ->with(['causer', 'subject'])
            ->orderBy('id', 'desc')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (AuditActivity $log) => [
                'id' => $log->id,
                'log_name' => $log->log_name,
                'log_name_label' => AuditLogName::tryFrom($log->log_name ?? '')?->label() ?? ucfirst($log->log_name ?? 'Sistem'),
                'description' => $log->description,
                'event' => $log->event,
                'causer' => $log->causer ? [
                    'id' => $log->causer->id,
                    'name' => $log->causer->name,
                    'email' => $log->causer->email,
                ] : null,
                'subject_type' => $log->subject_type ? class_basename($log->subject_type) : null,
                'subject_id' => $log->subject_id,
                'ip_address' => $log->getIpAddress(),
                'user_agent' => $log->getUserAgent(),
                'severity' => $log->getSeverity(),
                'has_diff' => ! empty($log->getDiff()),
                'created_at' => $log->created_at?->format('d M Y, H:i:s'),
                'created_at_human' => $log->created_at?->diffForHumans(),
            ]);

        $metrics = [
            'today_total' => AuditActivity::whereDate('created_at', today())->count(),
            'failed_logins_today' => AuditActivity::whereDate('created_at', today())->where('event', 'failed_login')->count(),
            'critical_today' => AuditActivity::whereDate('created_at', today())->whereJsonContains('properties->severity', 'critical')->count(),
            'month_total' => AuditActivity::whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()])->count(),
        ];

        $logNameOptions = array_map(fn ($case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], AuditLogName::cases());

        $severityOptions = array_map(fn ($case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], AuditSeverity::cases());

        $eventOptions = [
            ['value' => 'login', 'label' => 'Login Berhasil'],
            ['value' => 'logout', 'label' => 'Logout'],
            ['value' => 'failed_login', 'label' => 'Login Gagal'],
            ['value' => 'created', 'label' => 'Data Dibuat (Create)'],
            ['value' => 'updated', 'label' => 'Data Diubah (Update)'],
            ['value' => 'deleted', 'label' => 'Data Dihapus (Delete)'],
            ['value' => 'approved', 'label' => 'Disetujui (Approve)'],
            ['value' => 'rejected', 'label' => 'Ditolak (Reject)'],
            ['value' => 'exported', 'label' => 'Ekspor Data (Export)'],
        ];

        return Inertia::render('Audit/Index', [
            'logs' => $logs,
            'filters' => $filters,
            'metrics' => $metrics,
            'options' => [
                'log_names' => $logNameOptions,
                'severities' => $severityOptions,
                'events' => $eventOptions,
            ],
        ]);
    }

    public function show(Request $request, int|string $id): JsonResponse
    {
        $user = $request->user();
        if (! $user->hasAnyRole(['super_admin', 'hr_admin'])) {
            abort(403, 'Akses ditolak.');
        }

        $log = AuditActivity::with(['causer', 'subject'])->findOrFail($id);

        return response()->json([
            'id' => $log->id,
            'log_name' => $log->log_name,
            'log_name_label' => AuditLogName::tryFrom($log->log_name ?? '')?->label() ?? ucfirst($log->log_name ?? 'Sistem'),
            'description' => $log->description,
            'event' => $log->event,
            'causer' => $log->causer ? [
                'id' => $log->causer->id,
                'name' => $log->causer->name,
                'email' => $log->causer->email,
            ] : null,
            'subject_type' => $log->subject_type ? class_basename($log->subject_type) : null,
            'subject_id' => $log->subject_id,
            'ip_address' => $log->getIpAddress(),
            'user_agent' => $log->getUserAgent(),
            'severity' => $log->getSeverity(),
            'diff' => $log->getDiff(),
            'properties' => $log->properties,
            'created_at' => $log->created_at?->format('d M Y, H:i:s'),
            'created_at_human' => $log->created_at?->diffForHumans(),
        ]);
    }

    public function export(Request $request, ExportAuditLogCsvAction $action): StreamedResponse
    {
        $user = $request->user();
        if (! $user->hasAnyRole(['super_admin', 'hr_admin'])) {
            abort(403, 'Akses ditolak.');
        }

        return $action->execute(
            $request->only(['log_name', 'event', 'severity', 'search', 'start_date', 'end_date'])
        );
    }
}
