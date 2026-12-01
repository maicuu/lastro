<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('renders a styled 404', function () {
    $this->get('/rota-que-nao-existe')
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page->component('errors/status')->where('status', 404));
});

it('renders a styled 403', function () {
    $this->actingAs(User::factory()->coordinator()->create())
        ->get(route('admin.courses.index'))
        ->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page->component('errors/status')->where('status', 403));
});
