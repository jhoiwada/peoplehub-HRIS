<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Domain\Approval\Services\UnifiedApprovalService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApprovalCenterController extends Controller
{
    public function index(Request $request, UnifiedApprovalService $service): Response
    {
        $user = $request->user();

        return Inertia::render('Approvals/Index', [
            'canApprove' => $service->canApprove($user),
            'pendingApprovals' => $service->getPendingApprovals($user),
            'mySubmissions' => $service->getMySubmissions($user),
        ]);
    }
}
