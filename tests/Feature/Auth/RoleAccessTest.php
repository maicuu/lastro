<?php

use App\Models\Enrollment;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('forbids students from coordinator pages', function () {
    $this->actingAs(approvedStudent())->get(route('coordinator.dashboard'))->assertForbidden();
});

it('forbids coordinators from admin pages', function () {
    $this->actingAs(User::factory()->coordinator()->create())->get(route('admin.courses.index'))->assertForbidden();
});

it('holds students without an approved enrollment on the waiting page', function () {
    $student = User::factory()->student()->create();
    Enrollment::factory()->for($student, 'student')->create();

    $this->actingAs($student)->get(route('student.dashboard'))->assertRedirect(route('student.waiting'));
    $this->actingAs($student)->get(route('student.waiting'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('student/waiting')->where('status', 'pending'));
});

it('lets approved students into the dashboard and shares their context', function () {
    $this->actingAs(approvedStudent())->get(route('student.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('auth.user.role', 'student')
            ->where('enrollment.status', 'approved')
            ->where('badges.unseenDecisions', 0)
            ->where('institution', 'Faculdade Serra Clara'));
});

it('treats a student with no enrollment row as pending', function () {
    $student = User::factory()->student()->create();

    $this->actingAs($student)->get(route('student.dashboard'))->assertRedirect(route('student.waiting'));
    $this->actingAs($student)->get(route('student.waiting'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('student/waiting')
            ->where('status', 'pending')
            ->where('course', null)
            ->where('enrollment', null));
});
