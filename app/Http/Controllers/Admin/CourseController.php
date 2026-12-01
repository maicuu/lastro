<?php

namespace App\Http\Controllers\Admin;

use App\Enums\EnrollmentStatus;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\CourseRequest;
use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class CourseController extends Controller
{
    public function index(): Response
    {
        $courses = Course::query()
            ->with('coordinator')
            ->withCount(['categories', 'enrollments as students_count' => fn (Builder $query) => $query->where('status', EnrollmentStatus::Approved)])
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/courses/index', [
            'courses' => $courses->map(fn (Course $course) => [
                'id' => $course->id,
                'name' => $course->name,
                'requiredHours' => $course->required_hours,
                'coordinator' => $course->coordinator?->name,
                'studentsCount' => (int) $course->getAttribute('students_count'),
                'categoriesCount' => (int) $course->getAttribute('categories_count'),
            ])->all(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/courses/form', ['course' => null, 'coordinators' => $this->coordinatorOptions(null)]);
    }

    public function store(CourseRequest $request): RedirectResponse
    {
        Course::create($request->payload());
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Curso criado.']);

        return to_route('admin.courses.index');
    }

    public function edit(Course $course): Response
    {
        return Inertia::render('admin/courses/form', [
            'course' => [
                'id' => $course->id,
                'name' => $course->name,
                'requiredHours' => $course->required_hours,
                'coordinatorId' => $course->coordinator_id,
            ],
            'coordinators' => $this->coordinatorOptions($course),
        ]);
    }

    public function update(CourseRequest $request, Course $course): RedirectResponse
    {
        $course->update($request->payload());
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Curso atualizado.']);

        return to_route('admin.courses.index');
    }

    public function destroy(Course $course): RedirectResponse
    {
        if ($course->enrollments()->exists()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Este curso tem alunos matriculados e não pode ser excluído.']);

            return back();
        }

        $course->delete();
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Curso excluído.']);

        return to_route('admin.courses.index');
    }

    /**
     * @return list<array{id: int, name: string, email: string}>
     */
    private function coordinatorOptions(?Course $course): array
    {
        return array_values(User::query()
            ->where('role', Role::Coordinator)
            ->where(fn (Builder $query) => $query
                ->whereDoesntHave('coordinatedCourse')
                ->when($course?->coordinator_id, fn (Builder $q, int $id) => $q->orWhere('id', $id)))
            ->orderBy('name')
            ->get()
            ->map(fn (User $user) => ['id' => $user->id, 'name' => $user->name, 'email' => $user->email])
            ->all());
    }
}
