<?php

use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Models\Enrollment;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('lists the course queue oldest first and the pending enrollments', function () {
    $course = makeCourse();
    $student = approvedStudent($course);
    $category = ActivityCategory::factory()->for($course)->create();
    Activity::factory()->for($student, 'student')->for($category, 'category')->create(['created_at' => now()]);
    $older = Activity::factory()->for($student, 'student')->for($category, 'category')->create(['created_at' => now()->subDay()]);
    Activity::factory()->create();
    Enrollment::factory()->for($course)->create();

    $this->actingAs(coordinatorOf($course))->get(route('coordinator.dashboard'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('coordinator/dashboard')
            ->where('stats.pending', 2)
            ->where('stats.students', 1)
            ->has('queue', 2)
            ->where('queue.0.id', $older->id)
            ->has('enrollments', 1));
});

it('explains when the coordinator has no course yet', function () {
    $this->actingAs(User::factory()->coordinator()->create())->get(route('coordinator.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('course', null));
});
