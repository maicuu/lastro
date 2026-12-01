<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => config(['lastro.demo' => true]));

it('logs into the seeded coordinator account with one click', function () {
    $user = User::factory()->coordinator()->create(['email' => 'coordenacao@lastro.test']);

    $this->post(route('demo.login', 'coordenacao'))->assertRedirect(route('home'));

    $this->assertAuthenticatedAs($user);
});

it('is unavailable when demo mode is off', function () {
    config(['lastro.demo' => false]);
    User::factory()->admin()->create(['email' => 'admin@lastro.test']);

    $this->post(route('demo.login', 'admin'))->assertNotFound();

    $this->assertGuest();
});

it('tells the login page that demo mode is on', function () {
    $this->get(route('login'))->assertInertia(fn (Assert $page) => $page->component('auth/login')->where('demo', true));
});
