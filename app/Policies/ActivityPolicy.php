<?php

namespace App\Policies;

use App\Models\Activity;
use App\Models\User;

final class ActivityPolicy
{
    public function view(User $user, Activity $activity): bool
    {
        return $activity->user_id === $user->id || $user->coordinates($activity->courseId());
    }

    public function delete(User $user, Activity $activity): bool
    {
        return $activity->user_id === $user->id && $activity->isPending();
    }

    public function markSeen(User $user, Activity $activity): bool
    {
        return $activity->user_id === $user->id;
    }

    public function review(User $user, Activity $activity): bool
    {
        return $user->coordinates($activity->courseId());
    }
}
