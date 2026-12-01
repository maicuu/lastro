<?php

use App\Enums\EnrollmentStatus;
use App\Models\Enrollment;

it('approves a pending enrollment of its course', function () {
    $course = makeCourse();
    $enrollment = Enrollment::factory()->for($course)->create();

    $this->actingAs(coordinatorOf($course))->post(route('coordinator.enrollments.approve', $enrollment))
        ->assertRedirect(route('coordinator.dashboard'));

    expect($enrollment->fresh())
        ->status->toBe(EnrollmentStatus::Approved)
        ->reviewed_by->toBe(coordinatorOf($course)->id);
});

it('rejects a pending enrollment', function () {
    $course = makeCourse();
    $enrollment = Enrollment::factory()->for($course)->create();

    $this->actingAs(coordinatorOf($course))->post(route('coordinator.enrollments.reject', $enrollment));

    expect($enrollment->fresh()->status)->toBe(EnrollmentStatus::Rejected);
});

it('cannot decide enrollments of another course', function () {
    $enrollment = Enrollment::factory()->for(makeCourse())->create();

    $this->actingAs(coordinatorOf(makeCourse()))->post(route('coordinator.enrollments.approve', $enrollment))->assertForbidden();
});

it('does not decide the same enrollment twice', function () {
    $course = makeCourse();
    $enrollment = Enrollment::factory()->approved()->for($course)->create();

    $this->actingAs(coordinatorOf($course))->post(route('coordinator.enrollments.reject', $enrollment))->assertRedirect();

    expect($enrollment->fresh()->status)->toBe(EnrollmentStatus::Approved);
});
