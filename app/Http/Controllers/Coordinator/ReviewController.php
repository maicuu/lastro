<?php

namespace App\Http\Controllers\Coordinator;

use App\Actions\ReviewActivity;
use App\Enums\ActivityStatus;
use App\Exceptions\AlreadyReviewed;
use App\Http\Controllers\Controller;
use App\Http\Requests\RejectActivityRequest;
use App\Http\Resources\ActivityResource;
use App\Models\Activity;
use App\Progress\ProgressCalculator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class ReviewController extends Controller
{
    public function show(Activity $activity, ProgressCalculator $calculator): Response
    {
        Gate::authorize('review', $activity);

        $activity->load('student.enrollment', 'category');
        $student = $activity->student;
        $queue = $this->queueIds($activity->courseId());
        $position = array_search($activity->id, $queue, true);
        $progress = $calculator->forStudent($student);
        $category = $progress->category($activity->activity_category_id);
        $siblings = $student->activities()
            ->where('activity_category_id', $activity->activity_category_id)
            ->where('status', '!=', ActivityStatus::Rejected)
            ->oldest()
            ->orderBy('id')
            ->get();

        return Inertia::render('coordinator/review', [
            'activity' => ActivityResource::make($activity)->resolve(),
            'student' => [
                'id' => $student->id,
                'name' => $student->name,
                'registrationNumber' => $student->enrollment?->registration_number,
            ],
            'category' => $category?->toArray(),
            'categoryActivities' => ActivityResource::collection($siblings)->resolve(),
            'totals' => ['counted' => $progress->counted, 'required' => $progress->required, 'remaining' => $progress->remaining],
            'impact' => $activity->isPending() && $category !== null
                ? $calculator->impact($category, $activity->hours)->toArray()
                : null,
            'queue' => [
                'position' => $position === false ? null : $position + 1,
                'total' => count($queue),
                'previousId' => $position === false || $position === 0 ? null : $queue[$position - 1],
                'nextId' => $this->nextAfter($activity),
            ],
        ]);
    }

    public function approve(Request $request, Activity $activity, ReviewActivity $review): RedirectResponse
    {
        Gate::authorize('review', $activity);
        $next = $this->nextAfter($activity);

        try {
            $review->approve($activity, $this->currentUser($request));
            Inertia::flash('toast', ['type' => 'success', 'message' => 'Atividade validada.']);
        } catch (AlreadyReviewed) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Esta atividade já tinha sido revisada.']);
        }

        return $this->continueFrom($next);
    }

    public function reject(RejectActivityRequest $request, Activity $activity, ReviewActivity $review): RedirectResponse
    {
        $next = $this->nextAfter($activity);

        try {
            $review->reject($activity, $this->currentUser($request), $request->string('reason')->toString());
            Inertia::flash('toast', ['type' => 'success', 'message' => 'Atividade rejeitada. O aluno verá o motivo.']);
        } catch (AlreadyReviewed) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'Esta atividade já tinha sido revisada.']);
        }

        return $this->continueFrom($next);
    }

    /**
     * @return list<int>
     */
    private function queueIds(int $courseId): array
    {
        return array_values(Activity::query()->pending()->inCourse($courseId)->oldest()->orderBy('id')
            ->pluck('id')->map(fn ($id): int => (int) $id)->all());
    }

    /**
     * A pendente seguinte do curso na ordem da fila (created_at, id); depois
     * da última, volta para a mais antiga que sobrou.
     */
    private function nextAfter(Activity $activity): ?int
    {
        $others = fn (): Builder => Activity::query()->pending()->inCourse($activity->courseId())
            ->whereKeyNot($activity->id)->oldest()->orderBy('id');

        $next = $others()
            ->where(fn (Builder $query) => $query
                ->where('created_at', '>', $activity->created_at)
                ->orWhere(fn (Builder $tie) => $tie->where('created_at', $activity->created_at)->where('id', '>', $activity->id)))
            ->value('id') ?? $others()->value('id');

        return $next === null ? null : (int) $next;
    }

    private function continueFrom(?int $nextId): RedirectResponse
    {
        return $nextId === null
            ? to_route('coordinator.dashboard')
            : to_route('coordinator.review.show', $nextId);
    }
}
