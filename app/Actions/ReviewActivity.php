<?php

namespace App\Actions;

use App\Enums\ActivityStatus;
use App\Exceptions\AlreadyReviewed;
use App\Models\Activity;
use App\Models\User;
use Illuminate\Support\Facades\DB;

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

    private function decide(Activity $activity, User $coordinator, ActivityStatus $status, ?string $reason): Activity
    {
        return DB::transaction(function () use ($activity, $coordinator, $status, $reason): Activity {
            $locked = Activity::query()->lockForUpdate()->findOrFail($activity->id);

            if (! $locked->isPending()) {
                throw new AlreadyReviewed;
            }

            $locked->update([
                'status' => $status,
                'rejection_reason' => $reason,
                'reviewed_by' => $coordinator->id,
                'reviewed_at' => now(),
                'decision_seen_at' => null,
            ]);

            return $locked;
        });
    }
}
