<?php

use App\Enums\EnrollmentStatus;
use App\Enums\Role;
use App\Models\Enrollment;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->course = makeCourse();
});

function registration(array $overrides = []): array
{
    return [
        'name' => 'Bea Lima',
        'email' => 'bea@example.com',
        'registration_number' => '20261234567',
        'course_id' => test()->course->id,
        'password' => 'password',
        'password_confirmation' => 'password',
        ...$overrides,
    ];
}

it('renders the registration screen with the courses', function () {
    $this->get(route('register'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('auth/register')->has('courses', 1));
});

it('registers a student with a pending enrollment', function () {
    $this->post(route('register.store'), registration())->assertRedirect(route('home'));

    $user = User::where('email', 'bea@example.com')->firstOrFail();
    expect($user->role)->toBe(Role::Student)
        ->and($user->enrollment->status)->toBe(EnrollmentStatus::Pending)
        ->and($user->enrollment->course_id)->toBe($this->course->id)
        ->and($user->enrollment->registration_number)->toBe('20261234567');
    $this->assertAuthenticatedAs($user);
});

it('rejects a registration number already in use', function () {
    Enrollment::factory()->create(['registration_number' => '20261234567']);

    $this->post(route('register.store'), registration())->assertSessionHasErrors('registration_number');

    expect(User::where('email', 'bea@example.com')->exists())->toBeFalse();
});

it('requires an existing course', function () {
    $this->post(route('register.store'), registration(['course_id' => 999]))->assertSessionHasErrors('course_id');
});

it('ignores a role or an enrollment status sent in the registration body', function () {
    $this->post(route('register.store'), registration(['role' => 'admin', 'status' => 'approved']))
        ->assertRedirect(route('home'));

    $user = User::where('email', 'bea@example.com')->firstOrFail();
    expect($user->role)->toBe(Role::Student)
        ->and($user->enrollment->status)->toBe(EnrollmentStatus::Pending);
});
