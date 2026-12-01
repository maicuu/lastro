<?php

namespace App\Http\Controllers\Coordinator;

use App\Actions\ReviewEnrollment;
use App\Enums\EnrollmentStatus;
use App\Exceptions\AlreadyReviewed;
use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;

final class EnrollmentController extends Controller
{
    public function approve(Request $request, Enrollment $enrollment, ReviewEnrollment $review): RedirectResponse
    {
        return $this->decide($request, $enrollment, $review, EnrollmentStatus::Approved, 'Matrícula aprovada.');
    }

    public function reject(Request $request, Enrollment $enrollment, ReviewEnrollment $review): RedirectResponse
    {
        return $this->decide($request, $enrollment, $review, EnrollmentStatus::Rejected, 'Matrícula recusada.');
    }

    private function decide(Request $request, Enrollment $enrollment, ReviewEnrollment $review, EnrollmentStatus $decision, string $message): RedirectResponse
    {
        Gate::authorize('review', $enrollment);

        try {
            $review->handle($enrollment, $this->currentUser($request), $decision);
            Inertia::flash('toast', ['type' => 'success', 'message' => $message]);
        } catch (AlreadyReviewed) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Esta matrícula já tinha sido decidida.']);
        }

        return to_route('coordinator.dashboard');
    }
}
