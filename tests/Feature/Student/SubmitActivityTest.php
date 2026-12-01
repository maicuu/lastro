<?php

use App\Enums\ActivityStatus;
use App\Models\Activity;
use App\Models\ActivityCategory;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Support\SessionKey;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    Storage::fake('local');
    $this->course = makeCourse();
    $this->student = approvedStudent($this->course);
    $this->category = ActivityCategory::factory()->for($this->course)->create(['max_hours' => 60]);
});

it('shows the form with the course categories and their room under the cap', function () {
    $this->actingAs($this->student)->get(route('student.activities.create'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('student/activities/create')
            ->has('categories', 1)
            ->where('categories.0.remainingCapacity', 60));
});

it('stores the activity as pending with a private uuid proof', function () {
    $this->actingAs($this->student)->post(route('student.activities.store'), [
        'title' => 'Monitoria de Cálculo I',
        'hours' => 20,
        'activity_category_id' => $this->category->id,
        'proof' => pdfProof(),
    ])->assertRedirect();

    $activity = Activity::sole();
    expect($activity->status)->toBe(ActivityStatus::Pending)
        ->and($activity->hours)->toBe(20)
        ->and($activity->proof_original_name)->toBe('certificado.pdf')
        ->and($activity->proof_path)->toMatch('#^proofs/'.$this->student->id.'/[0-9a-f-]{36}\.pdf$#');
    Storage::disk('local')->assertExists($activity->proof_path);
});

it('rejects files that are not pdf or images', function () {
    $this->actingAs($this->student)->post(route('student.activities.store'), [
        'title' => 'Palestra',
        'hours' => 2,
        'activity_category_id' => $this->category->id,
        'proof' => UploadedFile::fake()->create('programa.exe', 10, 'application/x-msdownload'),
    ])->assertSessionHasErrors('proof');

    expect(Activity::count())->toBe(0);
});

it('rejects proofs larger than 10 MB', function () {
    $this->actingAs($this->student)->post(route('student.activities.store'), [
        'title' => 'Palestra',
        'hours' => 2,
        'activity_category_id' => $this->category->id,
        'proof' => UploadedFile::fake()->create('grande.pdf', 10241, 'application/pdf'),
    ])->assertSessionHasErrors(['proof' => 'O comprovante deve ser PDF, JPG, PNG ou WEBP de até 10 MB.']);
});

it('rejects categories from another course', function () {
    $foreign = ActivityCategory::factory()->create();

    $this->actingAs($this->student)->post(route('student.activities.store'), [
        'title' => 'Palestra',
        'hours' => 2,
        'activity_category_id' => $foreign->id,
        'proof' => pdfProof(),
    ])->assertSessionHasErrors('activity_category_id');
});

it('lets the student withdraw a pending activity and deletes the file', function () {
    Storage::disk('local')->put('proofs/x.pdf', '%PDF-1.4');
    $activity = Activity::factory()->for($this->student, 'student')->for($this->category, 'category')->create(['proof_path' => 'proofs/x.pdf']);

    $this->actingAs($this->student)->delete(route('student.activities.destroy', $activity))
        ->assertRedirect(route('student.dashboard'));

    expect(Activity::count())->toBe(0);
    Storage::disk('local')->assertMissing('proofs/x.pdf');
});

it('does not allow withdrawing a reviewed activity', function () {
    $activity = Activity::factory()->approved()->for($this->student, 'student')->for($this->category, 'category')->create();

    $this->actingAs($this->student)->delete(route('student.activities.destroy', $activity))->assertForbidden();
});

it('keeps an activity that was decided while the withdrawal was on its way', function () {
    Storage::disk('local')->put('proofs/x.pdf', '%PDF-1.4');
    $activity = Activity::factory()->for($this->student, 'student')->for($this->category, 'category')->create(['proof_path' => 'proofs/x.pdf']);
    $coordinatorId = coordinatorOf($this->course)->id;
    interleaveBefore('delete from "activities"', fn () => DB::table('activities')->where('id', $activity->id)->update([
        'status' => ActivityStatus::Approved->value,
        'reviewed_by' => $coordinatorId,
        'reviewed_at' => now(),
    ]));
    $panel = route('student.dashboard', ['atividade' => $activity->id]);

    $this->actingAs($this->student)->from($panel)->delete(route('student.activities.destroy', $activity))
        ->assertRedirect($panel)
        ->assertSessionHas(SessionKey::FLASH_DATA, ['toast' => ['type' => 'error', 'message' => 'Essa atividade já foi decidida e não pode mais ser retirada.']]);

    expect($activity->fresh()?->status)->toBe(ActivityStatus::Approved);
    Storage::disk('local')->assertExists('proofs/x.pdf');
});

it('forbids withdrawing a pending activity of another student', function () {
    Storage::disk('local')->put('proofs/other.pdf', '%PDF-1.4');
    $classmate = approvedStudent($this->course);
    $activity = Activity::factory()->for($classmate, 'student')->for($this->category, 'category')->create(['proof_path' => 'proofs/other.pdf']);

    $this->actingAs($this->student)->delete(route('student.activities.destroy', $activity))->assertForbidden();

    expect($activity->fresh()?->status)->toBe(ActivityStatus::Pending);
    Storage::disk('local')->assertExists('proofs/other.pdf');
});
