<?php

namespace App\Http\Controllers\Coordinator;

use App\Enums\EnrollmentStatus;
use App\Http\Controllers\Controller;
use App\Models\Activity;
use App\Models\Enrollment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $course = $this->coordinatedCourse($request);

        if ($course === null) {
            return Inertia::render('coordinator/dashboard', ['course' => null, 'queue' => [], 'enrollments' => [], 'stats' => null]);
        }

        $queue = Activity::query()->pending()->inCourse($course->id)
            ->with(['student.enrollment', 'category'])
            ->oldest()->orderBy('id')->limit(200)->get();

        $enrollments = $course->enrollments()->where('status', EnrollmentStatus::Pending)->with('student')->oldest()->get();

        return Inertia::render('coordinator/dashboard', [
            'course' => ['id' => $course->id, 'name' => $course->name, 'requiredHours' => $course->required_hours],
            'queue' => $queue->map(fn (Activity $activity) => [
                'id' => $activity->id,
                'title' => $activity->title,
                'hours' => $activity->hours,
                'student' => $activity->student->name,
                'registrationNumber' => $activity->student->enrollment?->registration_number,
                'category' => ['name' => $activity->category->name, 'color' => $activity->category->color?->value],
                'submittedAt' => $activity->created_at?->toIso8601String(),
            ])->all(),
            'enrollments' => $enrollments->map(fn (Enrollment $enrollment) => [
                'id' => $enrollment->id,
                'name' => $enrollment->student->name,
                'email' => $enrollment->student->email,
                'registrationNumber' => $enrollment->registration_number,
                'requestedAt' => $enrollment->created_at?->toIso8601String(),
            ])->all(),
            'stats' => [
                'pending' => Activity::query()->pending()->inCourse($course->id)->count(),
                'students' => $course->enrollments()->where('status', EnrollmentStatus::Approved)->count(),
            ],
        ]);
    }
}
