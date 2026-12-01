<?php

namespace App\Http\Middleware;

use App\Enums\Role;
use App\Models\Activity;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $user = $user instanceof User ? $user : null;

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'institution' => config('lastro.institution'),
            'demo' => (bool) config('lastro.demo'),
            'auth' => ['user' => $user?->only(['id', 'name', 'email', 'role'])],
            'enrollment' => fn () => $this->enrollment($user),
            'badges' => fn () => $this->badges($user),
        ];
    }

    /**
     * @return array{status: string, course: string}|null
     */
    private function enrollment(?User $user): ?array
    {
        if ($user === null || ! $user->hasRole(Role::Student)) {
            return null;
        }

        $enrollment = $user->enrollment()->with('course')->first();

        return $enrollment === null ? null : [
            'status' => $enrollment->status->value,
            'course' => $enrollment->course->name,
        ];
    }

    /**
     * @return array{unseenDecisions: int, pendingReviews: int}
     */
    private function badges(?User $user): array
    {
        $unseen = 0;
        $pending = 0;

        if ($user?->hasRole(Role::Student)) {
            $unseen = $user->activities()
                ->where('status', '!=', 'pending')
                ->whereNull('decision_seen_at')
                ->count();
        }

        $course = $user?->hasRole(Role::Coordinator) ? $user->coordinatedCourse : null;

        if ($course !== null) {
            $pending = Activity::query()->pending()->inCourse($course->id)->count();
        }

        return ['unseenDecisions' => $unseen, 'pendingReviews' => $pending];
    }
}
