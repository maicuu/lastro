<?php

namespace App\Policies;

use App\Models\ActivityCategory;
use App\Models\User;

final class ActivityCategoryPolicy
{
    public function manage(User $user, ActivityCategory $category): bool
    {
        return $user->coordinates($category->course_id);
    }
}
