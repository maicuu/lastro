<?php

namespace Database\Factories;

use App\Enums\ActivityStatus;
use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Activity> */
class ActivityFactory extends Factory
{
    public function definition(): array
    {
        return [
            'user_id' => User::factory()->student(),
            'activity_category_id' => ActivityCategory::factory(),
            'title' => fake()->sentence(4),
            'hours' => 10,
            'status' => ActivityStatus::Pending,
            'proof_path' => 'proofs/test/'.fake()->uuid().'.pdf',
            'proof_original_name' => 'certificado.pdf',
            'proof_mime' => 'application/pdf',
            'proof_size' => 1024,
        ];
    }

    public function approved(): static
    {
        return $this->state(fn () => [
            'status' => ActivityStatus::Approved,
            'reviewed_at' => now(),
            'decision_seen_at' => now(),
        ]);
    }

    public function rejected(string $reason = 'Comprovante ilegível, envie novamente.'): static
    {
        return $this->state(fn () => [
            'status' => ActivityStatus::Rejected,
            'rejection_reason' => $reason,
            'reviewed_at' => now(),
            'decision_seen_at' => now(),
        ]);
    }
}
