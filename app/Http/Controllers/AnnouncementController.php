<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Announcement\Actions\CreateAnnouncementAction;
use App\Domain\Announcement\Actions\DeleteAnnouncementAction;
use App\Domain\Announcement\Actions\MarkAnnouncementReadAction;
use App\Domain\Announcement\Actions\UpdateAnnouncementAction;
use App\Domain\Announcement\Enums\AnnouncementCategory;
use App\Domain\Announcement\Models\Announcement;
use App\Domain\Organization\Models\Branch;
use App\Domain\Organization\Models\Department;
use App\Http\Requests\StoreAnnouncementRequest;
use App\Http\Requests\UpdateAnnouncementRequest;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $canManage = $user->can('announcement.manage');

        $query = Announcement::with(['branch', 'department', 'author', 'reads'])
            ->orderByDesc('is_pinned')
            ->orderByDesc('published_at');

        if (! $canManage) {
            $query->active()->forUser($user);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('search')) {
            $search = '%'.$request->input('search').'%';
            $query->where(function ($q) use ($search) {
                $q->where('title', 'ilike', $search)
                    ->orWhere('content', 'ilike', $search);
            });
        }

        $announcements = $query->paginate(10)->withQueryString();

        // Transform pagination items
        $announcements->getCollection()->transform(function (Announcement $announcement) use ($user) {
            return [
                'id' => $announcement->id,
                'uuid' => $announcement->uuid,
                'title' => $announcement->title,
                'content_snippet' => Str::limit(strip_tags($announcement->content), 140),
                'category' => $announcement->category->value,
                'category_label' => $announcement->category->label(),
                'is_pinned' => $announcement->is_pinned,
                'published_at' => $announcement->published_at?->format('d M Y, H:i'),
                'expires_at' => $announcement->expires_at?->format('d M Y'),
                'branch_name' => $announcement->branch?->name ?? 'Semua Cabang',
                'department_name' => $announcement->department?->name ?? 'Semua Departemen',
                'author_name' => $announcement->author?->name ?? 'HR Manajemen',
                'is_read' => $announcement->isReadBy($user),
            ];
        });

        $categories = collect(AnnouncementCategory::cases())->map(fn ($cat) => [
            'value' => $cat->value,
            'label' => $cat->label(),
        ]);

        return Inertia::render('Announcement/Index', [
            'announcements' => $announcements,
            'filters' => $request->only(['category', 'search']),
            'categories' => $categories,
            'canManage' => $canManage,
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()->can('announcement.manage'), 403);

        $branches = Branch::where('is_active', true)->get(['id', 'name', 'code']);
        $departments = Department::where('is_active', true)->get(['id', 'name', 'code']);

        $categories = collect(AnnouncementCategory::cases())->map(fn ($cat) => [
            'value' => $cat->value,
            'label' => $cat->label(),
        ]);

        return Inertia::render('Announcement/Create', [
            'branches' => $branches,
            'departments' => $departments,
            'categories' => $categories,
        ]);
    }

    public function store(StoreAnnouncementRequest $request, CreateAnnouncementAction $action): RedirectResponse
    {
        $publishedAt = $request->filled('published_at')
            ? CarbonImmutable::parse($request->input('published_at'))
            : null;

        $expiresAt = $request->filled('expires_at')
            ? CarbonImmutable::parse($request->input('expires_at'))
            : null;

        $action->execute(
            author: $request->user(),
            title: $request->input('title'),
            content: $request->input('content'),
            category: $request->input('category'),
            isPinned: (bool) $request->input('is_pinned', false),
            branchId: $request->filled('branch_id') ? (int) $request->input('branch_id') : null,
            departmentId: $request->filled('department_id') ? (int) $request->input('department_id') : null,
            publishedAt: $publishedAt,
            expiresAt: $expiresAt,
        );

        return redirect()->route('announcements.index')
            ->with('success', 'Pengumuman berhasil dipublikasikan.');
    }

    public function show(Announcement $announcement, Request $request, MarkAnnouncementReadAction $markRead): Response
    {
        $user = $request->user();
        $canManage = $user->can('announcement.manage');

        // Check if user is allowed to view (must be active or can manage)
        if (! $canManage) {
            $matchingUser = Announcement::active()->forUser($user)->where('id', $announcement->id)->exists();
            abort_unless($matchingUser, 404);
        }

        // Mark read
        $markRead->execute($announcement, $user);

        return Inertia::render('Announcement/Show', [
            'announcement' => [
                'id' => $announcement->id,
                'uuid' => $announcement->uuid,
                'title' => $announcement->title,
                'content' => $announcement->content,
                'category' => $announcement->category->value,
                'category_label' => $announcement->category->label(),
                'is_pinned' => $announcement->is_pinned,
                'published_at' => $announcement->published_at?->format('d M Y, H:i'),
                'expires_at' => $announcement->expires_at?->format('d M Y'),
                'branch_name' => $announcement->branch?->name ?? 'Semua Cabang',
                'department_name' => $announcement->department?->name ?? 'Semua Departemen',
                'author_name' => $announcement->author?->name ?? 'HR Manajemen',
                'reads_count' => $announcement->reads()->count(),
            ],
            'canManage' => $canManage,
        ]);
    }

    public function edit(Announcement $announcement, Request $request): Response
    {
        abort_unless($request->user()->can('announcement.manage'), 403);

        $branches = Branch::where('is_active', true)->get(['id', 'name', 'code']);
        $departments = Department::where('is_active', true)->get(['id', 'name', 'code']);

        $categories = collect(AnnouncementCategory::cases())->map(fn ($cat) => [
            'value' => $cat->value,
            'label' => $cat->label(),
        ]);

        return Inertia::render('Announcement/Edit', [
            'announcement' => [
                'id' => $announcement->id,
                'uuid' => $announcement->uuid,
                'title' => $announcement->title,
                'content' => $announcement->content,
                'category' => $announcement->category->value,
                'branch_id' => $announcement->branch_id,
                'department_id' => $announcement->department_id,
                'is_pinned' => $announcement->is_pinned,
                'published_at' => $announcement->published_at?->format('Y-m-d\TH:i'),
                'expires_at' => $announcement->expires_at?->format('Y-m-d\TH:i'),
            ],
            'branches' => $branches,
            'departments' => $departments,
            'categories' => $categories,
        ]);
    }

    public function update(
        UpdateAnnouncementRequest $request,
        Announcement $announcement,
        UpdateAnnouncementAction $action
    ): RedirectResponse {
        $publishedAt = $request->filled('published_at')
            ? CarbonImmutable::parse($request->input('published_at'))
            : null;

        $expiresAt = $request->filled('expires_at')
            ? CarbonImmutable::parse($request->input('expires_at'))
            : null;

        $action->execute(
            announcement: $announcement,
            title: $request->input('title'),
            content: $request->input('content'),
            category: $request->input('category'),
            isPinned: (bool) $request->input('is_pinned', false),
            branchId: $request->filled('branch_id') ? (int) $request->input('branch_id') : null,
            departmentId: $request->filled('department_id') ? (int) $request->input('department_id') : null,
            publishedAt: $publishedAt,
            expiresAt: $expiresAt,
        );

        return redirect()->route('announcements.show', $announcement->uuid)
            ->with('success', 'Pengumuman berhasil diperbarui.');
    }

    public function destroy(Announcement $announcement, Request $request, DeleteAnnouncementAction $action): RedirectResponse
    {
        abort_unless($request->user()->can('announcement.manage'), 403);

        $action->execute($announcement);

        return redirect()->route('announcements.index')
            ->with('success', 'Pengumuman berhasil dihapus.');
    }
}
