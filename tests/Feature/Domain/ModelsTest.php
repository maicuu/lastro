<?php

use App\Enums\ActivityStatus;
use App\Enums\CategoryColor;
use App\Enums\Role;
use App\Models\Activity;
use App\Models\ActivityCategory;
use Illuminate\Database\QueryException;

it('links a student to course, categories and activities', function () {
    $course = makeCourse(200);
    $student = approvedStudent($course);
    $category = ActivityCategory::factory()->for($course)->create(['max_hours' => 60]);
    $activity = Activity::factory()->for($student, 'student')->for($category, 'category')->create(['hours' => 12]);

    expect($student->role)->toBe(Role::Student)
        ->and($student->enrollment->course->is($course))->toBeTrue()
        ->and(coordinatorOf($course)->coordinates($course->id))->toBeTrue()
        ->and($activity->status)->toBe(ActivityStatus::Pending)
        ->and($activity->courseId())->toBe($course->id)
        ->and($category->color)->toBe(CategoryColor::Cyan)
        ->and($student->activities)->toHaveCount(1);
});

it('assigns the next unused color to categories of the same course', function () {
    $course = makeCourse();

    $colors = ActivityCategory::factory()->for($course)->count(3)->create()->pluck('color')->all();

    expect($colors)->toBe([CategoryColor::Cyan, CategoryColor::Yellow, CategoryColor::Magenta]);
});

it('refuses to delete a category that has activities', function () {
    $activity = Activity::factory()->create();

    expect(fn () => $activity->category->delete())->toThrow(QueryException::class);
});

it('scopes pending activities by course', function () {
    $course = makeCourse();
    $category = ActivityCategory::factory()->for($course)->create();
    Activity::factory()->for($category, 'category')->create();
    Activity::factory()->approved()->for($category, 'category')->create();
    Activity::factory()->create();

    expect(Activity::query()->pending()->inCourse($course->id)->count())->toBe(1);
});
