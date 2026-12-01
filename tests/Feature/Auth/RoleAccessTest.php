<?php

use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Testing\Fluent\AssertableJson;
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
            ->has('auth.user', fn (AssertableJson $user) => $user->hasAll(['id', 'name', 'email', 'role']))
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

it('forbids each role from the pages of the other roles', function (string $role, string $route) {
    $user = match ($role) {
        'student' => approvedStudent(),
        'coordinator' => User::factory()->coordinator()->create(),
        'admin' => User::factory()->admin()->create(),
    };

    $this->actingAs($user)->get(route($route))->assertForbidden();
})->with([
    'aluno na coordenação' => ['student', 'coordinator.dashboard'],
    'aluno na administração' => ['student', 'admin.courses.index'],
    'coordenação no painel do aluno' => ['coordinator', 'student.dashboard'],
    'coordenação na espera do aluno' => ['coordinator', 'student.waiting'],
    'coordenação na administração' => ['coordinator', 'admin.courses.index'],
    'administração no painel do aluno' => ['admin', 'student.dashboard'],
    'administração na espera do aluno' => ['admin', 'student.waiting'],
    'administração na coordenação' => ['admin', 'coordinator.dashboard'],
]);

it('sends guests to the login page on every protected home', function (string $route) {
    $this->get(route($route))->assertRedirect(route('login'));
})->with([
    'painel do aluno' => ['student.dashboard'],
    'espera do aluno' => ['student.waiting'],
    'coordenação' => ['coordinator.dashboard'],
    'administração' => ['admin.courses.index'],
]);
