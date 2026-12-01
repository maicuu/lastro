<?php

namespace App\Actions;

use App\Enums\ActivityStatus;
use App\Exceptions\AlreadyReviewed;
use App\Models\Activity;
use App\Models\User;

final class ReviewActivity
{
    public function approve(Activity $activity, User $coordinator): Activity
    {
        return $this->decide($activity, $coordinator, ActivityStatus::Approved, null);
    }

    public function reject(Activity $activity, User $coordinator, string $reason): Activity
    {
        return $this->decide($activity, $coordinator, ActivityStatus::Rejected, $reason);
    }

    /**
     * A single conditional write instead of read-then-write: only one decision
     * can match the still-pending row, on any database driver (SQLite ignores
     * lockForUpdate).
     */
    private function decide(Activity $activity, User $coordinator, ActivityStatus $status, ?string $reason): Activity
    {
        $decided = Activity::query()
            ->whereKey($activity->id)
            ->where('status', ActivityStatus::Pending)
            ->update([
                'status' => $status,
                'rejection_reason' => $reason,
                'reviewed_by' => $coordinator->id,
                'reviewed_at' => now(),
                'decision_seen_at' => null,
            ]);

        if ($decided === 0) {
            throw new AlreadyReviewed;
        }

        return $activity->refresh();
    }
}
