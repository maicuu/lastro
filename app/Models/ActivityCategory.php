<?php

namespace App\Models;

use App\Enums\CategoryColor;
use Database\Factories\ActivityCategoryFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $course_id
 * @property string $name
 * @property string|null $description
 * @property int|null $max_hours
 * @property CategoryColor|null $color
 * @property-read Course $course
 */
#[Fillable(['course_id', 'name', 'description', 'max_hours', 'color'])]
class ActivityCategory extends Model
{
    /** @use HasFactory<ActivityCategoryFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'max_hours' => 'integer',
            'color' => CategoryColor::class,
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (ActivityCategory $category): void {
            if ($category->color !== null) {
                return;
            }

            /** @var array<int, CategoryColor> $used */
            $used = self::query()->where('course_id', $category->course_id)->pluck('color')->all();
            $category->color = CategoryColor::next($used);
        });
    }

    /** @return BelongsTo<Course, $this> */
    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }

    /** @return HasMany<Activity, $this> */
    public function activities(): HasMany
    {
        return $this->hasMany(Activity::class);
    }
}
