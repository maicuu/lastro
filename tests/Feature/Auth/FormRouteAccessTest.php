<?php

use App\Models\ActivityCategory;
use App\Models\User;

it('sends guests to the login page from the create and edit forms', function () {
    $category = ActivityCategory::factory()->create();

    $this->get(route('coordinator.categories.create'))->assertRedirect(route('login'));
    $this->get(route('coordinator.categories.edit', $category))->assertRedirect(route('login'));
    $this->get(route('admin.courses.create'))->assertRedirect(route('login'));
    $this->get(route('admin.coordinators.create'))->assertRedirect(route('login'));
});

it('forbids the wrong roles from the create forms', function (string $role, string $route) {
    $user = match ($role) {
        'student' => approvedStudent(),
        'coordinator' => User::factory()->coordinator()->create(),
        'admin' => User::factory()->admin()->create(),
    };

    $this->actingAs($user)->get(route($route))->assertForbidden();
})->with([
    'aluno cria categoria' => ['student', 'coordinator.categories.create'],
    'administração cria categoria' => ['admin', 'coordinator.categories.create'],
    'aluno cria curso' => ['student', 'admin.courses.create'],
    'coordenação cria curso' => ['coordinator', 'admin.courses.create'],
    'aluno cria coordenador' => ['student', 'admin.coordinators.create'],
    'coordenação cria coordenador' => ['coordinator', 'admin.coordinators.create'],
]);

it('lets the right role open each create form', function () {
    $this->actingAs(coordinatorOf(makeCourse()))->get(route('coordinator.categories.create'))->assertOk();

    $admin = User::factory()->admin()->create();
    $this->actingAs($admin)->get(route('admin.courses.create'))->assertOk();
    $this->actingAs($admin)->get(route('admin.coordinators.create'))->assertOk();
});

it('opens the category edit form only for the coordinator of its course', function () {
    $course = makeCourse();
    $own = ActivityCategory::factory()->for($course)->create();
    $foreign = ActivityCategory::factory()->create();

    $this->actingAs(coordinatorOf($course))->get(route('coordinator.categories.edit', $own))->assertOk();
    $this->actingAs(coordinatorOf($course))->get(route('coordinator.categories.edit', $foreign))->assertForbidden();
    $this->actingAs(approvedStudent())->get(route('coordinator.categories.edit', $own))->assertForbidden();
    $this->actingAs(User::factory()->admin()->create())->get(route('coordinator.categories.edit', $own))->assertForbidden();
});
