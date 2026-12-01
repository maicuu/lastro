<?php

use App\Http\Resources\ActivityResource;
use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
    $this->course = makeCourse();
    $this->student = approvedStudent($this->course);
    $category = ActivityCategory::factory()->for($this->course)->create();
    Storage::disk('local')->put('proofs/1/abc.pdf', '%PDF-1.4 fake');
    $this->activity = Activity::factory()
        ->for($this->student, 'student')
        ->for($category, 'category')
        ->create(['proof_path' => 'proofs/1/abc.pdf', 'proof_original_name' => 'certificado.pdf']);
});

it('streams the proof inline to its owner', function () {
    $response = $this->actingAs($this->student)->get(route('proofs.show', $this->activity));

    $response->assertOk()
        ->assertHeader('Content-Type', 'application/pdf')
        ->assertHeader('X-Content-Type-Options', 'nosniff');
    expect($response->headers->get('Content-Disposition'))->toStartWith('inline');
});

it('lets the coordinator of the course see it', function () {
    $this->actingAs(coordinatorOf($this->course))->get(route('proofs.show', $this->activity))->assertOk();
});

it('hides it from other students, other coordinators and admins', function () {
    $this->actingAs(approvedStudent())->get(route('proofs.show', $this->activity))->assertForbidden();
    $this->actingAs(coordinatorOf(makeCourse()))->get(route('proofs.show', $this->activity))->assertForbidden();
    $this->actingAs(User::factory()->admin()->create())->get(route('proofs.show', $this->activity))->assertForbidden();
});

it('exposes the proof url through the activity resource', function () {
    $item = ActivityResource::make($this->activity)->resolve();

    expect($item['proof'])->toBe([
        'url' => route('proofs.show', $this->activity),
        'name' => 'certificado.pdf',
        'mime' => 'application/pdf',
        'isImage' => false,
    ])->and($item['statusLabel'])->toBe('Em análise');
});
