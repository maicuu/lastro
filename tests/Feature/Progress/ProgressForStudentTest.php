<?php

use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Progress\ProgressCalculator;

it('builds progress from the database for a student', function () {
    $course = makeCourse(100);
    $student = approvedStudent($course);
    $ensino = ActivityCategory::factory()->for($course)->create(['max_hours' => 30]);
    $pesquisa = ActivityCategory::factory()->for($course)->uncapped()->create();
    Activity::factory()->approved()->for($student, 'student')->for($ensino, 'category')->create(['hours' => 40]);
    Activity::factory()->for($student, 'student')->for($pesquisa, 'category')->create(['hours' => 10]);
    Activity::factory()->approved()->for($ensino, 'category')->create(['hours' => 99]);

    $progress = app(ProgressCalculator::class)->forStudent($student);

    expect($progress->counted)->toBe(30)
        ->and($progress->remaining)->toBe(70)
        ->and($progress->category($ensino->id)->excess)->toBe(10)
        ->and($progress->category($pesquisa->id)->pending)->toBe(10);
});

it('previews the impact of a pending activity against the student progress', function () {
    $course = makeCourse();
    $student = approvedStudent($course);
    $extensao = ActivityCategory::factory()->for($course)->create(['max_hours' => 60]);
    Activity::factory()->approved()->for($student, 'student')->for($extensao, 'category')->create(['hours' => 52]);
    $pending = Activity::factory()->for($student, 'student')->for($extensao, 'category')->create(['hours' => 12]);

    $impact = app(ProgressCalculator::class)->impactOf($pending);

    expect($impact->wouldCount)->toBe(8)->and($impact->wouldExceed)->toBe(4);
});
