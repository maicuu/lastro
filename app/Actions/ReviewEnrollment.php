<?php

namespace App\Actions;

use App\Enums\EnrollmentStatus;
use App\Exceptions\AlreadyReviewed;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

final class ReviewEnrollment
{
    public function handle(Enrollment $enrollment, User $coordinator, EnrollmentStatus $decision): void
    {
        DB::transaction(function () use ($enrollment, $coordinator, $decision): void {
            $locked = Enrollment::query()->lockForUpdate()->findOrFail($enrollment->id);

            if ($locked->status !== EnrollmentStatus::Pending) {
                throw new AlreadyReviewed;
            }

            $locked->update([
                'status' => $decision,
                'reviewed_by' => $coordinator->id,
                'reviewed_at' => now(),
            ]);
        });
    }
}
