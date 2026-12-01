<?php

namespace App\Http\Controllers\Student;

use App\Enums\EnrollmentStatus;
use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class WaitingController extends Controller
{
    public function __invoke(Request $request): Response|RedirectResponse
    {
        $enrollment = $this->currentUser($request)->enrollment()->with('course')->first();

        if ($enrollment?->isApproved()) {
            return to_route('student.dashboard');
        }

        $status = $enrollment->status ?? EnrollmentStatus::Pending;

        return Inertia::render('student/waiting', [
            'status' => $status->value,
            'statusLabel' => $status->label(),
            'course' => $enrollment?->course->name,
        ]);
    }
}
