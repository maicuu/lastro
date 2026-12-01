<?php

namespace App\Http\Controllers\Coordinator;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityResource;
use App\Models\User;
use App\Progress\ProgressCalculator;
use App\Reports\StudentReport;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class StudentController extends Controller
{
    public function index(Request $request, ProgressCalculator $calculator): Response
    {
        $course = $this->requireCoordinatedCourse($request);
        $course->load('categories');
        $search = trim($request->string('busca')->toString());

        $students = User::query()
            ->where('role', Role::Student)
            ->whereHas('enrollment', fn (Builder $query) => $query->where('course_id', $course->id))
            ->when($search !== '', fn (Builder $query) => $query->where(fn (Builder $inner) => $inner
                ->where('name', 'like', "%{$search}%")
                ->orWhereHas('enrollment', fn (Builder $enrollment) => $enrollment->where('registration_number', 'like', "%{$search}%"))))
            ->with(['enrollment', 'activities:id,user_id,activity_category_id,hours,status'])
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $student) => [
                'id' => $student->id,
                'name' => $student->name,
                'registrationNumber' => $student->enrollment?->registration_number,
                'enrollmentStatus' => $student->enrollment?->status->value,
                'progress' => $calculator->calculate($course->required_hours, $course->categories, $student->activities)->toArray(),
            ]);

        return Inertia::render('coordinator/students/index', ['search' => $search, 'students' => $students]);
    }

    public function show(User $student, ProgressCalculator $calculator): Response
    {
        Gate::authorize('viewStudent', $student);

        return Inertia::render('coordinator/students/show', [
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'registrationNumber' => $student->enrollment?->registration_number,
            ],
            'progress' => $calculator->forStudent($student)->toArray(),
            'activities' => ActivityResource::collection($student->activities()->oldest()->orderBy('id')->get())->resolve(),
        ]);
    }

    public function report(User $student, StudentReport $report): HttpResponse
    {
        Gate::authorize('viewStudent', $student);

        return $report->stream($student);
    }
}
