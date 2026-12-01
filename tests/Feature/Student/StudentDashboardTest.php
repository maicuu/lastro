<?php

use App\Models\Activity;
use App\Models\ActivityCategory;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->course = makeCourse(200);
    $this->student = approvedStudent($this->course);
    $this->category = ActivityCategory::factory()->for($this->course)->create(['max_hours' => 60]);
});

it('renders progress, activities and the selected activity', function () {
    $activity = Activity::factory()->approved()->for($this->student, 'student')->for($this->category, 'category')->create(['hours' => 70]);

    $this->actingAs($this->student)->get(route('student.dashboard', ['atividade' => $activity->id]))
        ->assertInertia(fn (Assert $page) => $page
            ->component('student/dashboard')
            ->where('progress.counted', 60)
            ->where('progress.categories.0.excess', 10)
            ->has('activities', 1)
            ->where('activities.0.proof.url', route('proofs.show', $activity))
            ->where('selectedId', $activity->id));
});

it('never shows activities of other students', function () {
    $foreign = Activity::factory()->for($this->category, 'category')->create();

    $this->actingAs($this->student)->get(route('student.dashboard', ['atividade' => $foreign->id]))
        ->assertInertia(fn (Assert $page) => $page->has('activities', 0)->where('selectedId', null));
});

it('marks a decision as seen only for its owner', function () {
    $activity = Activity::factory()->rejected()->for($this->student, 'student')->for($this->category, 'category')->create(['decision_seen_at' => null]);

    $this->actingAs(approvedStudent($this->course))->patch(route('student.activities.seen', $activity))->assertForbidden();
    $this->actingAs($this->student)->patch(route('student.activities.seen', $activity))->assertRedirect();

    expect($activity->fresh()->decision_seen_at)->not->toBeNull();
});

it('counts unseen decisions in the header badge', function () {
    Activity::factory()->rejected()->for($this->student, 'student')->for($this->category, 'category')->create(['decision_seen_at' => null]);

    $this->actingAs($this->student)->get(route('student.dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('badges.unseenDecisions', 1)->where('activities.0.unseen', true));
});

it('keeps a new decision unseen while the panel only shows it by default', function () {
    $activity = Activity::factory()->rejected()->for($this->student, 'student')->for($this->category, 'category')->create(['decision_seen_at' => null]);

    // o painel abre nela sem ?atividade=; só o PATCH do clique a marca como vista
    $this->actingAs($this->student)->get(route('student.dashboard'))
        ->assertInertia(fn (Assert $page) => $page->where('selectedId', null)->where('activities.0.unseen', true));

    expect($activity->fresh()->decision_seen_at)->toBeNull();
});
