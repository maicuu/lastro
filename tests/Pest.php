<?php

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

pest()->extend(TestCase::class)->use(RefreshDatabase::class)->in('Feature', 'Browser');
pest()->extend(TestCase::class)->in('Unit');

function makeCourse(int $requiredHours = 200): Course
{
    $coordinator = User::factory()->coordinator()->create();

    return Course::factory()->coordinatedBy($coordinator)->create(['required_hours' => $requiredHours]);
}

function approvedStudent(?Course $course = null): User
{
    $course ??= makeCourse();
    $student = User::factory()->student()->create();
    Enrollment::factory()->approved()->for($student, 'student')->for($course)->create();

    return $student->fresh();
}

function coordinatorOf(Course $course): User
{
    return $course->coordinator()->firstOrFail();
}

function pdfProof(string $name = 'certificado.pdf'): UploadedFile
{
    return UploadedFile::fake()->create($name, 120, 'application/pdf');
}

/**
 * Runs $competitor once, right before the first statement starting with
 * $statement reaches the database: another request committing its write
 * between our read and our own write.
 */
function interleaveBefore(string $statement, Closure $competitor): void
{
    $fired = false;

    DB::connection()->beforeExecuting(function (string $query) use (&$fired, $statement, $competitor): void {
        if ($fired || ! str_starts_with($query, $statement)) {
            return;
        }

        $fired = true;
        $competitor();
    });
}
