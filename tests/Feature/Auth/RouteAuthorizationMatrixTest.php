<?php

use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

/*
 * Spec §14.3: every route of spec §8 against the visitors who must stay out.
 * Guests land on the login page; signed-in users of a role the route is not
 * for get a 403. A route's parameter names the fixture built in beforeEach.
 */

/**
 * @return array<string, array{list<string>, string, string, string|null}>
 */
function matrixRoutes(): array
{
    $everyone = ['student', 'coordinator', 'admin'];

    return [
        // [roles allowed, method, route name, parameter]
        'GET /' => [$everyone, 'GET', 'home', null],
        'GET /aguardando-aprovacao' => [['student'], 'GET', 'student.waiting', null],
        'GET /painel' => [['student'], 'GET', 'student.dashboard', null],
        'GET /atividades/nova' => [['student'], 'GET', 'student.activities.create', null],
        'POST /atividades' => [['student'], 'POST', 'student.activities.store', null],
        'DELETE /atividades/{activity}' => [['student'], 'DELETE', 'student.activities.destroy', 'activity'],
        'PATCH /atividades/{activity}/visto' => [['student'], 'PATCH', 'student.activities.seen', 'activity'],
        'GET /relatorio' => [['student'], 'GET', 'student.report', null],
        'GET /comprovantes/{activity}' => [['student', 'coordinator'], 'GET', 'proofs.show', 'activity'],
        'GET /coordenacao' => [['coordinator'], 'GET', 'coordinator.dashboard', null],
        'GET /coordenacao/revisao/{activity}' => [['coordinator'], 'GET', 'coordinator.review.show', 'activity'],
        'POST /coordenacao/revisao/{activity}/validar' => [['coordinator'], 'POST', 'coordinator.review.approve', 'activity'],
        'POST /coordenacao/revisao/{activity}/rejeitar' => [['coordinator'], 'POST', 'coordinator.review.reject', 'activity'],
        'POST /coordenacao/matriculas/{enrollment}/aprovar' => [['coordinator'], 'POST', 'coordinator.enrollments.approve', 'enrollment'],
        'POST /coordenacao/matriculas/{enrollment}/recusar' => [['coordinator'], 'POST', 'coordinator.enrollments.reject', 'enrollment'],
        'GET /coordenacao/alunos' => [['coordinator'], 'GET', 'coordinator.students.index', null],
        'GET /coordenacao/alunos/{student}' => [['coordinator'], 'GET', 'coordinator.students.show', 'student'],
        'GET /coordenacao/alunos/{student}/relatorio' => [['coordinator'], 'GET', 'coordinator.students.report', 'student'],
        'GET /coordenacao/categorias' => [['coordinator'], 'GET', 'coordinator.categories.index', null],
        'GET /coordenacao/categorias/criar' => [['coordinator'], 'GET', 'coordinator.categories.create', null],
        'POST /coordenacao/categorias' => [['coordinator'], 'POST', 'coordinator.categories.store', null],
        'GET /coordenacao/categorias/{category}/editar' => [['coordinator'], 'GET', 'coordinator.categories.edit', 'category'],
        'PUT /coordenacao/categorias/{category}' => [['coordinator'], 'PUT', 'coordinator.categories.update', 'category'],
        'DELETE /coordenacao/categorias/{category}' => [['coordinator'], 'DELETE', 'coordinator.categories.destroy', 'category'],
        'GET /admin/cursos' => [['admin'], 'GET', 'admin.courses.index', null],
        'GET /admin/cursos/criar' => [['admin'], 'GET', 'admin.courses.create', null],
        'POST /admin/cursos' => [['admin'], 'POST', 'admin.courses.store', null],
        'GET /admin/cursos/{course}/editar' => [['admin'], 'GET', 'admin.courses.edit', 'course'],
        'PUT /admin/cursos/{course}' => [['admin'], 'PUT', 'admin.courses.update', 'course'],
        'DELETE /admin/cursos/{course}' => [['admin'], 'DELETE', 'admin.courses.destroy', 'course'],
        'GET /admin/coordenadores' => [['admin'], 'GET', 'admin.coordinators.index', null],
        'GET /admin/coordenadores/criar' => [['admin'], 'GET', 'admin.coordinators.create', null],
        'POST /admin/coordenadores' => [['admin'], 'POST', 'admin.coordinators.store', null],
        'GET /settings/profile' => [$everyone, 'GET', 'profile.edit', null],
        'PATCH /settings/profile' => [$everyone, 'PATCH', 'profile.update', null],
        'GET /settings/security' => [$everyone, 'GET', 'security.edit', null],
        'PUT /settings/password' => [$everyone, 'PUT', 'user-password.update', null],
    ];
}

dataset('every route', fn () => array_map(
    fn (array $route) => array_slice($route, 1),
    matrixRoutes(),
));

dataset('every wrong role', function () {
    foreach (matrixRoutes() as $label => [$allowed, $method, $name, $parameter]) {
        foreach (array_diff(['student', 'coordinator', 'admin'], $allowed) as $role) {
            yield "{$label} as {$role}" => [$role, $method, $name, $parameter];
        }
    }
});

beforeEach(function () {
    Storage::fake('local');
    $this->course = makeCourse();
    $this->student = approvedStudent($this->course);
    $this->category = ActivityCategory::factory()->for($this->course)->create();
    $this->activity = Activity::factory()->for($this->student, 'student')->for($this->category, 'category')->create();
    $this->enrollment = Enrollment::factory()->for($this->course)->create();
});

it('sends guests to the login page', function (string $method, string $name, ?string $parameter) {
    $this->call($method, route($name, $parameter === null ? [] : [$this->{$parameter}]))
        ->assertRedirect(route('login'));
})->with('every route');

it('forbids signed-in users of the other roles', function (string $role, string $method, string $name, ?string $parameter) {
    $user = match ($role) {
        'student' => $this->student,
        'coordinator' => coordinatorOf($this->course),
        'admin' => User::factory()->admin()->create(),
    };

    $this->actingAs($user)
        ->call($method, route($name, $parameter === null ? [] : [$this->{$parameter}]))
        ->assertForbidden();
})->with('every wrong role');

it('keeps signed-in users out of the demo login', function () {
    config(['lastro.demo' => true]);
    User::factory()->admin()->create(['email' => 'admin@lastro.test']);

    $this->actingAs($this->student)->post(route('demo.login', 'admin'))->assertRedirect();

    $this->assertAuthenticatedAs($this->student);
});
