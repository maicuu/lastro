<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\User;

final class UserPolicy
{
    public function viewStudent(User $user, User $student): bool
    {
        $courseId = $student->enrollment?->course_id;

        return $student->hasRole(Role::Student) && $courseId !== null && $user->coordinates($courseId);
    }
}
