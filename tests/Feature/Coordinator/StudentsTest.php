<?php

use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->course = makeCourse();
    $this->coordinator = coordinatorOf($this->course);
});

it('lists only the students of the course, with their progress', function () {
    approvedStudent($this->course)->update(['name' => 'Ana Rocha']);
    approvedStudent();

    $this->actingAs($this->coordinator)->get(route('coordinator.students.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('coordinator/students/index')
            ->has('students.data', 1)
            ->where('students.data.0.name', 'Ana Rocha')
            ->where('students.data.0.progress.required', 200));
});

it('searches by name or registration number', function () {
    $ana = approvedStudent($this->course);
    $ana->update(['name' => 'Ana Rocha']);
    $ana->enrollment->update(['registration_number' => '20260000001']);
    approvedStudent($this->course)->update(['name' => 'Bruno Lima']);

    $this->actingAs($this->coordinator)->get(route('coordinator.students.index', ['busca' => 'Bruno']))
        ->assertInertia(fn (Assert $page) => $page->has('students.data', 1)->where('students.data.0.name', 'Bruno Lima'));

    $this->actingAs($this->coordinator)->get(route('coordinator.students.index', ['busca' => '0000001']))
        ->assertInertia(fn (Assert $page) => $page->has('students.data', 1)->where('students.data.0.name', 'Ana Rocha'));
});

it('shows a student of the course and hides students of other courses', function () {
    $mine = approvedStudent($this->course);

    $this->actingAs($this->coordinator)->get(route('coordinator.students.show', $mine))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('coordinator/students/show')->where('student.id', $mine->id));

    $this->actingAs($this->coordinator)->get(route('coordinator.students.show', approvedStudent()))->assertForbidden();
});
