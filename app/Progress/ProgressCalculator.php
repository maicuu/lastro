<?php

namespace App\Progress;

use App\Enums\ActivityStatus;
use App\Enums\CategoryColor;
use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Models\User;
use LogicException;

final class ProgressCalculator
{
    /**
     * @param  iterable<ActivityCategory>  $categories
     * @param  iterable<Activity>  $activities
     */
    public function calculate(int $requiredHours, iterable $categories, iterable $activities): StudentProgress
    {
        /** @var array<int, int> $approved */
        $approved = [];
        /** @var array<int, int> $pending */
        $pending = [];

        foreach ($activities as $activity) {
            $key = $activity->activity_category_id;

            if ($activity->status === ActivityStatus::Approved) {
                $approved[$key] = ($approved[$key] ?? 0) + $activity->hours;
            } elseif ($activity->status === ActivityStatus::Pending) {
                $pending[$key] = ($pending[$key] ?? 0) + $activity->hours;
            }
        }

        $rows = [];

        foreach ($categories as $category) {
            $approvedHours = $approved[$category->id] ?? 0;
            $cap = $category->max_hours;
            $counted = $cap === null ? $approvedHours : min($approvedHours, $cap);

            $rows[] = new CategoryProgress(
                id: $category->id,
                name: $category->name,
                description: $category->description,
                color: $category->color ?? CategoryColor::Cyan,
                maxHours: $cap,
                approved: $approvedHours,
                pending: $pending[$category->id] ?? 0,
                counted: $counted,
                excess: $approvedHours - $counted,
                remainingCapacity: $cap === null ? null : max(0, $cap - $approvedHours),
            );
        }

        $counted = array_sum(array_map(fn (CategoryProgress $row) => $row->counted, $rows));
        $percent = $requiredHours > 0 ? min(100, intdiv($counted * 100, $requiredHours)) : 100;

        return new StudentProgress(
            required: $requiredHours,
            counted: $counted,
            remaining: max(0, $requiredHours - $counted),
            percent: $percent,
            completed: $counted >= $requiredHours,
            categories: $rows,
        );
    }

    public function forStudent(User $student): StudentProgress
    {
        $enrollment = $student->enrollment()->with('course.categories')->firstOrFail();
        $course = $enrollment->course;

        return $this->calculate(
            $course->required_hours,
            $course->categories,
            $student->activities()->get(['id', 'activity_category_id', 'hours', 'status']),
        );
    }

    public function impact(CategoryProgress $category, int $hours): ValidationImpact
    {
        $wouldCount = $category->remainingCapacity === null
            ? $hours
            : min($hours, $category->remainingCapacity);

        return new ValidationImpact(hours: $hours, wouldCount: $wouldCount, wouldExceed: $hours - $wouldCount);
    }

    public function impactOf(Activity $activity): ValidationImpact
    {
        $category = $this->forStudent($activity->student)->category($activity->activity_category_id)
            ?? throw new LogicException('A categoria da atividade não pertence ao curso do aluno.');

        return $this->impact($category, $activity->hours);
    }
}
