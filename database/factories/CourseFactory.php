<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Course> */
class CourseFactory extends Factory
{
    public function definition(): array
    {
        return [
            'name' => 'Curso de '.fake()->unique()->word(),
            'required_hours' => 200,
            'coordinator_id' => null,
        ];
    }

    public function coordinatedBy(User $coordinator): static
    {
        return $this->state(fn () => ['coordinator_id' => $coordinator->id]);
    }
}
