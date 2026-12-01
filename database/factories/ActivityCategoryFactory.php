<?php

namespace Database\Factories;

use App\Models\ActivityCategory;
use App\Models\Course;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ActivityCategory> */
class ActivityCategoryFactory extends Factory
{
    public function definition(): array
    {
        return [
            'course_id' => Course::factory(),
            'name' => 'Categoria '.fake()->unique()->word(),
            'description' => null,
            'max_hours' => 60,
        ];
    }

    public function uncapped(): static
    {
        return $this->state(fn () => ['max_hours' => null]);
    }
}
