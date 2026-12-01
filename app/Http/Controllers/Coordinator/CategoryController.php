<?php

namespace App\Http\Controllers\Coordinator;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryRequest;
use App\Models\ActivityCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class CategoryController extends Controller
{
    public function index(Request $request): Response
    {
        $course = $this->requireCoordinatedCourse($request);
        $categories = $course->categories()->withCount('activities')->get();

        return Inertia::render('coordinator/categories/index', [
            'course' => ['name' => $course->name, 'requiredHours' => $course->required_hours],
            'categories' => $categories->map(fn (ActivityCategory $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'description' => $category->description,
                'maxHours' => $category->max_hours,
                'color' => $category->color?->value,
                'activitiesCount' => (int) $category->getAttribute('activities_count'),
            ])->all(),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->requireCoordinatedCourse($request);

        return Inertia::render('coordinator/categories/form', ['category' => null]);
    }

    public function store(CategoryRequest $request): RedirectResponse
    {
        $this->requireCoordinatedCourse($request)->categories()->create($request->payload());
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Categoria criada.']);

        return to_route('coordinator.categories.index');
    }

    public function edit(ActivityCategory $category): Response
    {
        Gate::authorize('manage', $category);

        return Inertia::render('coordinator/categories/form', [
            'category' => [
                'id' => $category->id,
                'name' => $category->name,
                'description' => $category->description,
                'maxHours' => $category->max_hours,
            ],
        ]);
    }

    public function update(CategoryRequest $request, ActivityCategory $category): RedirectResponse
    {
        Gate::authorize('manage', $category);
        $category->update($request->payload());
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Categoria atualizada. O progresso dos alunos já usa o novo teto.']);

        return to_route('coordinator.categories.index');
    }

    public function destroy(ActivityCategory $category): RedirectResponse
    {
        Gate::authorize('manage', $category);

        if ($category->activities()->exists()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Esta categoria tem atividades e não pode ser excluída.']);

            return back();
        }

        $category->delete();
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Categoria excluída.']);

        return to_route('coordinator.categories.index');
    }
}
