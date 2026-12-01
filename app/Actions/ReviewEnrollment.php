<?php

namespace App\Actions;

use App\Enums\EnrollmentStatus;
use App\Exceptions\AlreadyReviewed;
use App\Models\Enrollment;
use App\Models\User;

final class ReviewEnrollment
{
    /**
     * Same conditional write as ReviewActivity: the first decision on the
     * pending row wins, the second one matches nothing.
     */
    public function handle(Enrollment $enrollment, User $coordinator, EnrollmentStatus $decision): Enrollment
    {
        $decided = Enrollment::query()
            ->whereKey($enrollment->id)
            ->where('status', EnrollmentStatus::Pending)
            ->update([
                'status' => $decision,
                'reviewed_by' => $coordinator->id,
                'reviewed_at' => now(),
            ]);

        if ($decided === 0) {
            throw new AlreadyReviewed;
        }

        return $enrollment->refresh();
    }
}
