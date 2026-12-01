<?php

use App\Enums\Role;
use App\Models\User;

it('sends guests to the login page', function () {
    $this->get('/')->assertRedirect(route('login'));
});

it('sends each role to its home', function (Role $role, string $route) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)->get('/')->assertRedirect(route($route));
})->with([
    'aluno' => [Role::Student, 'student.dashboard'],
    'coordenação' => [Role::Coordinator, 'coordinator.dashboard'],
    'administração' => [Role::Admin, 'admin.courses.index'],
]);

it('lands on home after logging in', function () {
    $user = User::factory()->coordinator()->create();

    $this->post(route('login.store'), ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect(route('home'));
});
