<?php

namespace App\Policies;

use App\Models\Enrollment;
use App\Models\User;

final class EnrollmentPolicy
{
    public function review(User $user, Enrollment $enrollment): bool
    {
        return $user->coordinates($enrollment->course_id);
    }
}
