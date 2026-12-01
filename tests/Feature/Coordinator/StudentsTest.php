<?php

use App\Models\Activity;
use App\Models\ActivityCategory;
use Illuminate\Support\Facades\DB;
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

it('computes the progress of each student separately, honoring the category cap', function () {
    $teaching = ActivityCategory::factory()->create(['course_id' => $this->course->id, 'name' => 'Ensino', 'max_hours' => 60]);
    $research = ActivityCategory::factory()->uncapped()->create(['course_id' => $this->course->id, 'name' => 'Pesquisa']);

    $ana = approvedStudent($this->course);
    $ana->update(['name' => 'Ana Rocha']);
    Activity::factory()->approved()->create(['user_id' => $ana->id, 'activity_category_id' => $teaching->id, 'hours' => 40]);
    Activity::factory()->approved()->create(['user_id' => $ana->id, 'activity_category_id' => $research->id, 'hours' => 30]);
    Activity::factory()->create(['user_id' => $ana->id, 'activity_category_id' => $teaching->id, 'hours' => 20]);

    $bruno = approvedStudent($this->course);
    $bruno->update(['name' => 'Bruno Lima']);
    Activity::factory()->approved()->create(['user_id' => $bruno->id, 'activity_category_id' => $teaching->id, 'hours' => 90]);
    Activity::factory()->rejected()->create(['user_id' => $bruno->id, 'activity_category_id' => $research->id, 'hours' => 50]);

    $this->actingAs($this->coordinator)->get(route('coordinator.students.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->has('students.data', 2)
            ->where('students.data.0.name', 'Ana Rocha')
            ->where('students.data.0.progress.counted', 70)
            ->where('students.data.0.progress.percent', 35)
            ->where('students.data.0.progress.categories.0.pending', 20)
            ->where('students.data.0.progress.categories.1.counted', 30)
            ->where('students.data.1.name', 'Bruno Lima')
            ->where('students.data.1.progress.counted', 60)
            ->where('students.data.1.progress.percent', 30)
            ->where('students.data.1.progress.categories.0.approved', 90)
            ->where('students.data.1.progress.categories.0.excess', 30)
            ->where('students.data.1.progress.categories.1.counted', 0));
});

it('keeps students of other courses out of the search, by name and by registration number', function () {
    $mine = approvedStudent($this->course);
    $mine->update(['name' => 'Bruno Lima']);
    $mine->enrollment->update(['registration_number' => '20260000001']);

    $otherCourse = makeCourse();
    $stranger = approvedStudent($otherCourse);
    $stranger->update(['name' => 'Bruno Sampaio']);
    $stranger->enrollment->update(['registration_number' => '99990000001']);

    $this->actingAs($this->coordinator)->get(route('coordinator.students.index', ['busca' => 'Bruno']))
        ->assertInertia(fn (Assert $page) => $page->has('students.data', 1)->where('students.data.0.id', $mine->id));

    $this->actingAs($this->coordinator)->get(route('coordinator.students.index', ['busca' => '0000001']))
        ->assertInertia(fn (Assert $page) => $page->has('students.data', 1)->where('students.data.0.id', $mine->id));

    $this->actingAs(coordinatorOf($otherCourse))->get(route('coordinator.students.index', ['busca' => '0000001']))
        ->assertInertia(fn (Assert $page) => $page->has('students.data', 1)->where('students.data.0.id', $stranger->id));
});

it('does not run extra queries per student on the list', function () {
    $category = ActivityCategory::factory()->create(['course_id' => $this->course->id]);

    $countQueries = function () {
        // Usuário novo a cada medição: a relação do curso fica em cache na instância.
        $coordinator = coordinatorOf($this->course);

        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->actingAs($coordinator)->get(route('coordinator.students.index'))->assertOk();
        DB::disableQueryLog();

        return count(DB::getQueryLog());
    };

    $addStudents = function (int $amount) use ($category) {
        foreach (range(1, $amount) as $unused) {
            $student = approvedStudent($this->course);
            Activity::factory()->approved()->count(2)->create(['user_id' => $student->id, 'activity_category_id' => $category->id]);
        }
    };

    $addStudents(2);
    $withTwo = $countQueries();

    $addStudents(8);
    $withTen = $countQueries();

    expect($withTen)->toBe($withTwo);
});
