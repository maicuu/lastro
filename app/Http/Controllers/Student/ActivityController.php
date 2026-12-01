<?php

namespace App\Http\Controllers\Student;

use App\Actions\SubmitActivity;
use App\Enums\ActivityStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreActivityRequest;
use App\Models\Activity;
use App\Progress\CategoryProgress;
use App\Progress\ProgressCalculator;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

final class ActivityController extends Controller
{
    public function create(Request $request, ProgressCalculator $calculator): Response
    {
        $progress = $calculator->forStudent($this->currentUser($request));

        return Inertia::render('student/activities/create', [
            'categories' => array_map(fn (CategoryProgress $category) => $category->toArray(), $progress->categories),
        ]);
    }

    public function store(StoreActivityRequest $request, SubmitActivity $submit): RedirectResponse
    {
        $activity = $submit->handle($this->currentUser($request), [
            'title' => $request->string('title')->toString(),
            'hours' => $request->integer('hours'),
            'activity_category_id' => $request->integer('activity_category_id'),
        ], $request->proof());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Atividade enviada para análise.']);

        return to_route('student.dashboard', ['atividade' => $activity->id]);
    }

    public function destroy(Request $request, Activity $activity): RedirectResponse
    {
        Gate::authorize('delete', $activity);

        // Conditional delete: a decision that lands after the policy check
        // keeps the activity (and its proof) instead of being wiped out.
        $withdrawn = Activity::query()
            ->whereKey($activity->id)
            ->where('user_id', $this->currentUser($request)->id)
            ->where('status', ActivityStatus::Pending)
            ->delete();

        if ($withdrawn === 0) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Essa atividade já foi decidida e não pode mais ser retirada.']);

            return back(fallback: route('student.dashboard', ['atividade' => $activity->id]));
        }

        Storage::disk('local')->delete($activity->proof_path);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Envio retirado.']);

        return to_route('student.dashboard');
    }
}
