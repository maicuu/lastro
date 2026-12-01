<?php

use App\Enums\Role;
use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;

it('creates a coordinator and sends the set-password link', function () {
    Notification::fake();

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.coordinators.store'), [
        'name' => 'Helena Duarte', 'email' => 'helena@exemplo.test',
    ])->assertRedirect(route('admin.coordinators.index'));

    $user = User::where('email', 'helena@exemplo.test')->firstOrFail();
    expect($user->role)->toBe(Role::Coordinator);
    Notification::assertSentTo($user, ResetPassword::class);
});

it('requires a unique email', function () {
    User::factory()->create(['email' => 'helena@exemplo.test']);

    $this->actingAs(User::factory()->admin()->create())->post(route('admin.coordinators.store'), [
        'name' => 'Helena Duarte', 'email' => 'helena@exemplo.test',
    ])->assertSessionHasErrors('email');
});

it('is restricted to admins', function () {
    $this->actingAs(coordinatorOf(makeCourse()))->get(route('admin.coordinators.index'))->assertForbidden();
});
