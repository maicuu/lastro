<?php

use App\Enums\Role;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;
use Inertia\Support\SessionKey;

it('creates a coordinator and sends the set-password link', function () {
    Notification::fake();

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.coordinators.store'), [
        'name' => 'Helena Duarte', 'email' => 'helena@exemplo.test',
    ])->assertRedirect(route('admin.coordinators.index'));

    $user = User::where('email', 'helena@exemplo.test')->firstOrFail();
    expect($user->role)->toBe(Role::Coordinator);
    Notification::assertSentTo($user, ResetPassword::class);
});

it('tells the admin where the link went without pointing at server files', function (string $mailer, string $message) {
    Notification::fake();
    config(['mail.default' => $mailer]);

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.coordinators.store'), [
        'name' => 'Helena Duarte', 'email' => 'helena@exemplo.test',
    ])->assertSessionHas(SessionKey::FLASH_DATA, ['toast' => ['type' => 'success', 'message' => $message]]);
})->with([
    'real mailer' => ['smtp', 'Coordenador criado. Enviamos a ele um link para definir a senha.'],
    'local log mailer' => ['log', 'Coordenador criado. Neste ambiente local, o e-mail com o link para definir a senha fica no log da aplicação.'],
]);

it('requires a unique email', function () {
    User::factory()->create(['email' => 'helena@exemplo.test']);

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.coordinators.store'), [
        'name' => 'Helena Duarte', 'email' => 'helena@exemplo.test',
    ])->assertSessionHasErrors(['email' => 'Já existe uma conta com este e-mail.']);
});

it('is restricted to admins', function () {
    $this->actingAs(coordinatorOf(makeCourse()))->get(route('admin.coordinators.index'))->assertForbidden();
});

it('stores the e-mail in lowercase', function () {
    Notification::fake();

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.coordinators.store'), [
        'name' => 'Helena Duarte', 'email' => '  Helena@Exemplo.test ',
    ])->assertRedirect(route('admin.coordinators.index'));

    expect(User::where('email', 'helena@exemplo.test')->exists())->toBeTrue()
        ->and(User::where('email', 'Helena@Exemplo.test')->exists())->toBeFalse();
});

it('rejects an e-mail that only differs by case', function () {
    User::factory()->create(['email' => 'helena@exemplo.test']);

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.coordinators.store'), [
        'name' => 'Helena Duarte', 'email' => 'Helena@Exemplo.test',
    ])->assertSessionHasErrors('email');

    expect(User::where('email', 'like', 'helena@exemplo.test')->count())->toBe(1);
});

it('lets a coordinator created with a mixed-case e-mail set a password and log in', function () {
    Notification::fake();

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.coordinators.store'), [
        'name' => 'Helena Duarte', 'email' => 'Helena@Exemplo.test',
    ]);
    auth()->logout();

    $user = User::where('email', 'helena@exemplo.test')->firstOrFail();
    $token = null;
    Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use (&$token) {
        $token = $notification->token;

        return true;
    });

    $this->post(route('password.update'), [
        'token' => $token,
        'email' => 'Helena@Exemplo.test',
        'password' => 'uma-senha-forte-123',
        'password_confirmation' => 'uma-senha-forte-123',
    ])->assertSessionHasNoErrors()->assertRedirect(route('login'));

    $this->post(route('login.store'), ['email' => 'Helena@Exemplo.test', 'password' => 'uma-senha-forte-123']);

    $this->assertAuthenticatedAs($user);
});
