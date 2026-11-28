<?php

namespace App\Http\Middleware;

use App\Domain\Announcement\Models\Announcement;
use App\Domain\Approval\Services\UnifiedApprovalService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $approvalService = $user ? app(UnifiedApprovalService::class) : null;

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? array_merge($user->toArray(), [
                    'roles' => $user->getRoleNames()->toArray(),
                    'permissions' => $user->getAllPermissions()->pluck('name')->toArray(),
                    'is_admin' => $user->hasAnyRole(['super_admin', 'hr_admin']),
                    'can_approve' => $approvalService?->canApprove($user) ?? false,
                    'employee_id' => $user->employee?->id,
                ]) : null,
            ],
            'notifications' => $user ? fn (): array => $this->resolveNotifications($user, $approvalService) : null,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function resolveNotifications($user, UnifiedApprovalService $approvalService): array
    {
        $unreadQuery = Announcement::active()
            ->forUser($user)
            ->whereDoesntHave('reads', fn (Builder $q) => $q->where('user_id', $user->id));

        $unreadItems = (clone $unreadQuery)
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at')
            ->limit(3)
            ->get()
            ->map(fn (Announcement $a): array => [
                'uuid' => $a->uuid,
                'title' => $a->title,
                'category_label' => $a->category->label(),
                'published_at' => $a->published_at?->format('d M Y'),
            ])
            ->values()
            ->all();

        return [
            'unread_announcements_count' => (clone $unreadQuery)->count(),
            'pending_approvals_count' => $approvalService->countPendingApprovals($user),
            'unread_announcements' => $unreadItems,
        ];
    }
}
