<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\Activity;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;

final class ActivitySeenController extends Controller
{
    public function __invoke(Activity $activity): RedirectResponse
    {
        Gate::authorize('markSeen', $activity);

        if ($activity->hasUnseenDecision()) {
            $activity->forceFill(['decision_seen_at' => now()])->save();
        }

        return back();
    }
}
