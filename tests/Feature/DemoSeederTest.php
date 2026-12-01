<?php

use App\Enums\EnrollmentStatus;
use App\Enums\Role;
use App\Models\Activity;
use App\Models\Enrollment;
use App\Models\User;
use App\Progress\ProgressCalculator;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Storage;

it('seeds the demo world described in the spec', function () {
    Storage::fake('local');

    $this->seed(DatabaseSeeder::class);

    $ana = User::where('email', 'aluna@lastro.test')->firstOrFail();
    $progress = app(ProgressCalculator::class)->forStudent($ana);

    expect($progress->counted)->toBe(142)
        ->and($progress->required)->toBe(200)
        ->and(collect($progress->categories)->sum('excess'))->toBe(12)
        ->and($ana->activities()->pending()->count())->toBe(2)
        ->and($ana->activities()->where('status', 'rejected')->whereNull('decision_seen_at')->count())->toBe(1)
        ->and(User::where('email', 'coordenacao@lastro.test')->firstOrFail()->role)->toBe(Role::Coordinator)
        ->and(User::where('email', 'admin@lastro.test')->firstOrFail()->role)->toBe(Role::Admin)
        ->and(Enrollment::where('status', EnrollmentStatus::Pending)->count())->toBe(2)
        ->and(User::where('role', Role::Student)->count())->toBe(15);

    Storage::disk('local')->assertExists(Activity::firstOrFail()->proof_path);
});
