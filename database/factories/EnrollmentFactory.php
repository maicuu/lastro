<?php

namespace Database\Factories;

use App\Enums\EnrollmentStatus;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Enrollment> */
class EnrollmentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->student(),
            'course_id' => Course::factory(),
            'registration_number' => fake()->unique()->numerify('2026#######'),
            'status' => EnrollmentStatus::Pending,
        ];
    }

    public function approved(): static
    {
        return $this->state(fn () => ['status' => EnrollmentStatus::Approved, 'reviewed_at' => now()]);
    }

    public function rejected(): static
    {
        return $this->state(fn () => ['status' => EnrollmentStatus::Rejected, 'reviewed_at' => now()]);
    }
}
