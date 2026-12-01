<?php

use App\Enums\ActivityStatus;
use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Inertia\Support\SessionKey;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->course = makeCourse();
    $this->coordinator = coordinatorOf($this->course);
    $this->student = approvedStudent($this->course);
    $this->extensao = ActivityCategory::factory()->for($this->course)->create(['name' => 'Extensão', 'max_hours' => 60]);
    Activity::factory()->approved()->for($this->student, 'student')->for($this->extensao, 'category')->create(['hours' => 52]);
    $this->first = Activity::factory()->for($this->student, 'student')->for($this->extensao, 'category')
        ->create(['hours' => 12, 'created_at' => now()->subDays(2)]);
    $this->second = Activity::factory()->for($this->student, 'student')->for($this->extensao, 'category')
        ->create(['hours' => 4, 'created_at' => now()->subDay()]);
});

it('shows the proof, the impact and the queue position', function () {
    $this->actingAs($this->coordinator)->get(route('coordinator.review.show', $this->first))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('coordinator/review')
            ->where('activity.id', $this->first->id)
            ->where('impact.wouldCount', 8)
            ->where('impact.wouldExceed', 4)
            ->where('queue.position', 1)
            ->where('queue.total', 2)
            ->where('queue.nextId', $this->second->id)
            ->has('categoryActivities', 3));
});

it('approves and moves on to the next pending activity', function () {
    $this->actingAs($this->coordinator)->post(route('coordinator.review.approve', $this->first))
        ->assertRedirect(route('coordinator.review.show', $this->second));

    expect($this->first->fresh())
        ->status->toBe(ActivityStatus::Approved)
        ->reviewed_by->toBe($this->coordinator->id)
        ->decision_seen_at->toBeNull();
});

it('requires a reason of at least 10 characters to reject', function () {
    $this->actingAs($this->coordinator)->post(route('coordinator.review.reject', $this->first), ['reason' => 'curto'])
        ->assertSessionHasErrors('reason');
    expect($this->first->fresh()->status)->toBe(ActivityStatus::Pending);

    $this->actingAs($this->coordinator)->post(route('coordinator.review.reject', $this->first), ['reason' => 'O certificado não informa a carga horária.'])
        ->assertRedirect(route('coordinator.review.show', $this->second));
    expect($this->first->fresh())
        ->status->toBe(ActivityStatus::Rejected)
        ->rejection_reason->toBe('O certificado não informa a carga horária.');
});

it('refuses a second decision on the same activity', function () {
    $this->first->update(['status' => ActivityStatus::Rejected, 'rejection_reason' => 'Ilegível, envie de novo.']);

    $this->actingAs($this->coordinator)->post(route('coordinator.review.approve', $this->first))->assertRedirect();

    expect($this->first->fresh()->status)->toBe(ActivityStatus::Rejected);
});

it('keeps the decision that reached the database first', function (string $action, array $payload, ActivityStatus $theirs) {
    $colleague = User::factory()->coordinator()->create();
    interleaveBefore('update "activities"', fn () => DB::table('activities')->where('id', $this->first->id)->update([
        'status' => $theirs->value,
        'rejection_reason' => $theirs === ActivityStatus::Rejected ? 'Decidida antes por outra pessoa.' : null,
        'reviewed_by' => $colleague->id,
        'reviewed_at' => now(),
    ]));

    $this->actingAs($this->coordinator)->post(route("coordinator.review.{$action}", $this->first), $payload)
        ->assertRedirect(route('coordinator.review.show', $this->second))
        ->assertSessionHas(SessionKey::FLASH_DATA, ['toast' => ['type' => 'error', 'message' => 'Esta atividade já tinha sido revisada.']]);

    expect($this->first->fresh())
        ->status->toBe($theirs)
        ->reviewed_by->toBe($colleague->id);
})->with([
    'validar depois de uma rejeição' => ['approve', [], ActivityStatus::Rejected],
    'rejeitar depois de uma validação' => ['reject', ['reason' => 'O certificado está ilegível.'], ActivityStatus::Approved],
]);

it('advances to the activity after the current one and wraps to the oldest at the end', function () {
    $third = Activity::factory()->for($this->student, 'student')->for($this->extensao, 'category')
        ->create(['hours' => 2, 'created_at' => now()]);

    $this->actingAs($this->coordinator)->get(route('coordinator.review.show', $this->second))
        ->assertInertia(fn (Assert $page) => $page->where('queue.position', 2)->where('queue.nextId', $third->id));
    $this->actingAs($this->coordinator)->get(route('coordinator.review.show', $third))
        ->assertInertia(fn (Assert $page) => $page->where('queue.position', 3)->where('queue.nextId', $this->first->id));

    $this->actingAs($this->coordinator)->post(route('coordinator.review.approve', $this->second))
        ->assertRedirect(route('coordinator.review.show', $third));
    $this->actingAs($this->coordinator)->post(route('coordinator.review.reject', $third), ['reason' => 'Falta a assinatura do responsável.'])
        ->assertRedirect(route('coordinator.review.show', $this->first));
});

it('returns to the queue page when nothing is left', function () {
    $this->second->delete();

    $this->actingAs($this->coordinator)->post(route('coordinator.review.approve', $this->first))
        ->assertRedirect(route('coordinator.dashboard'));
});

it('sends the coordinator back to the queue when the activity was withdrawn', function () {
    $withdrawn = $this->first->id;
    $this->first->delete();
    $toast = ['toast' => ['type' => 'info', 'message' => 'Esta atividade não está mais na fila: o aluno retirou o envio.']];

    $this->actingAs($this->coordinator)->get(route('coordinator.review.show', $withdrawn))
        ->assertRedirect(route('coordinator.dashboard'))
        ->assertSessionHas(SessionKey::FLASH_DATA, $toast);
    $this->actingAs($this->coordinator)->post(route('coordinator.review.approve', $withdrawn))
        ->assertRedirect(route('coordinator.dashboard'));
    $this->actingAs($this->coordinator)->post(route('coordinator.review.reject', $withdrawn), ['reason' => 'O certificado está ilegível.'])
        ->assertRedirect(route('coordinator.dashboard'));
});

it('forbids coordinators of other courses', function () {
    $other = coordinatorOf(makeCourse());

    $this->actingAs($other)->get(route('coordinator.review.show', $this->first))->assertForbidden();
    $this->actingAs($other)->post(route('coordinator.review.approve', $this->first))->assertForbidden();
    $this->actingAs($other)->post(route('coordinator.review.reject', $this->first), ['reason' => 'Tentativa de outro curso.'])->assertForbidden();
});
