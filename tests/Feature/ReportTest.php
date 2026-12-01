<?php

use App\Models\Activity;
use App\Models\ActivityCategory;

beforeEach(function () {
    $this->course = makeCourse();
    $this->student = approvedStudent($this->course);
    $category = ActivityCategory::factory()->for($this->course)->create(['name' => 'Extensão', 'max_hours' => 60]);
    Activity::factory()->approved()->for($this->student, 'student')->for($category, 'category')->create(['hours' => 70]);
});

it('streams the report to the student', function () {
    $response = $this->actingAs($this->student)->get(route('student.report'));

    $response->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect($response->getContent())->toStartWith('%PDF');
});

it('streams the report to the coordinator of the course', function () {
    $this->actingAs(coordinatorOf($this->course))
        ->get(route('coordinator.students.report', $this->student))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

it('hides the report from coordinators of other courses', function () {
    $this->actingAs(coordinatorOf(makeCourse()))
        ->get(route('coordinator.students.report', $this->student))
        ->assertForbidden();
});

it('keeps the student report route away from other roles', function () {
    $this->actingAs(coordinatorOf($this->course))->get(route('student.report'))->assertForbidden();
});
