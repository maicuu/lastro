<?php

use App\Models\Course;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => $this->admin = User::factory()->admin()->create());

it('lists the courses', function () {
    makeCourse();

    $this->actingAs($this->admin)->get(route('admin.courses.index'))
        ->assertInertia(fn (Assert $page) => $page->component('admin/courses/index')->has('courses', 1));
});

it('creates a course with a coordinator', function () {
    $coordinator = User::factory()->coordinator()->create();

    $this->actingAs($this->admin)->post(route('admin.courses.store'), [
        'name' => 'Pedagogia', 'required_hours' => 180, 'coordinator_id' => $coordinator->id,
    ])->assertRedirect(route('admin.courses.index'));

    expect(Course::where('name', 'Pedagogia')->firstOrFail())
        ->required_hours->toBe(180)
        ->coordinator_id->toBe($coordinator->id);
});

it('does not give a second course to the same coordinator', function () {
    $taken = makeCourse();

    $this->actingAs($this->admin)->post(route('admin.courses.store'), [
        'name' => 'Pedagogia', 'required_hours' => 180, 'coordinator_id' => $taken->coordinator_id,
    ])->assertSessionHasErrors('coordinator_id');
});

it('explains a duplicated course name', function () {
    makeCourse()->update(['name' => 'Pedagogia']);

    $this->actingAs($this->admin)->post(route('admin.courses.store'), [
        'name' => 'Pedagogia', 'required_hours' => 180,
    ])->assertSessionHasErrors(['name' => 'Já existe um curso com este nome.']);
});

it('refuses a student as coordinator', function () {
    $this->actingAs($this->admin)->post(route('admin.courses.store'), [
        'name' => 'Pedagogia', 'required_hours' => 180, 'coordinator_id' => approvedStudent()->id,
    ])->assertSessionHasErrors('coordinator_id');
});

it('updates a course keeping its own coordinator', function () {
    $course = makeCourse();

    $this->actingAs($this->admin)->put(route('admin.courses.update', $course), [
        'name' => 'Direito Noturno', 'required_hours' => 240, 'coordinator_id' => $course->coordinator_id,
    ])->assertRedirect(route('admin.courses.index'));

    expect($course->fresh())
        ->name->toBe('Direito Noturno')
        ->required_hours->toBe(240)
        ->coordinator_id->toBe($course->coordinator_id);
});

it('offers only free coordinators plus the current one when editing', function () {
    $course = makeCourse();
    $free = User::factory()->coordinator()->create();
    makeCourse();

    $this->actingAs($this->admin)->get(route('admin.courses.edit', $course))
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/courses/form')
            ->where('coordinators', fn ($options) => collect($options)->pluck('id')->sort()->values()->all() === collect([$course->coordinator_id, $free->id])->sort()->values()->all()));
});

it('blocks deleting a course with enrollments', function () {
    $course = makeCourse();
    approvedStudent($course);

    $this->actingAs($this->admin)->delete(route('admin.courses.destroy', $course))->assertRedirect();

    expect(Course::whereKey($course->id)->exists())->toBeTrue();
});

it('is restricted to admins', function () {
    $this->actingAs(coordinatorOf(makeCourse()))->get(route('admin.courses.index'))->assertForbidden();
});
