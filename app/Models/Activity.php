<?php

namespace App\Models;

use App\Enums\ActivityStatus;
use Database\Factories\ActivityFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $activity_category_id
 * @property string $title
 * @property int $hours
 * @property ActivityStatus $status
 * @property string|null $rejection_reason
 * @property int|null $reviewed_by
 * @property Carbon|null $reviewed_at
 * @property Carbon|null $decision_seen_at
 * @property string $proof_path
 * @property string $proof_original_name
 * @property string $proof_mime
 * @property int $proof_size
 * @property Carbon|null $created_at
 * @property-read User $student
 * @property-read ActivityCategory $category
 */
#[Fillable([
    'user_id', 'activity_category_id', 'title', 'hours', 'status', 'rejection_reason',
    'reviewed_by', 'reviewed_at', 'decision_seen_at',
    'proof_path', 'proof_original_name', 'proof_mime', 'proof_size',
])]
class Activity extends Model
{
    /** @use HasFactory<ActivityFactory> */
    use HasFactory;

    /** @var array<string, mixed> */
    protected $attributes = ['status' => 'pending'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'hours' => 'integer',
            'status' => ActivityStatus::class,
            'reviewed_at' => 'datetime',
            'decision_seen_at' => 'datetime',
            'proof_size' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /** @return BelongsTo<ActivityCategory, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(ActivityCategory::class, 'activity_category_id');
    }

    /** @return BelongsTo<User, $this> */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function isPending(): bool
    {
        return $this->status === ActivityStatus::Pending;
    }

    public function hasUnseenDecision(): bool
    {
        return ! $this->isPending() && $this->decision_seen_at === null;
    }

    public function courseId(): int
    {
        return $this->category->course_id;
    }

    /** @param  Builder<Activity>  $query */
    public function scopePending(Builder $query): void
    {
        $query->where('status', ActivityStatus::Pending);
    }

    /** @param  Builder<Activity>  $query */
    public function scopeInCourse(Builder $query, int $courseId): void
    {
        $query->whereHas('category', fn (Builder $category) => $category->where('course_id', $courseId));
    }
}
