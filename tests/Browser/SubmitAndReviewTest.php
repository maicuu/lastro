<?php

use App\Enums\ActivityStatus;
use App\Models\Activity;
use App\Models\ActivityCategory;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    $this->withVite();
    Storage::fake('local');
});

it('lets a student submit an activity and see it pending', function () {
    $course = makeCourse();
    $student = approvedStudent($course);
    $category = ActivityCategory::factory()->for($course)->create(['name' => 'Extensão', 'max_hours' => 60]);

    $this->actingAs($student);

    visit(route('student.activities.create'))
        ->fill('title', 'Oficina de robótica')
        ->select('activity_category_id', (string) $category->id)
        ->fill('hours', '12')
        ->attach('proof', base_path('tests/Browser/fixtures/certificado.pdf'))
        ->press('Enviar para análise')
        ->assertSee('Atividade enviada para análise.')
        ->assertSee('Oficina de robótica')
        ->assertPresent('button.border-dashed[aria-label="Oficina de robótica, 12 horas, em análise"]')
        ->assertNoJavaScriptErrors();

    expect(Activity::sole()->status)->toBe(ActivityStatus::Pending);
});

it('lets the coordinator validate with the keyboard and move on', function () {
    $course = makeCourse();
    $student = approvedStudent($course);
    $category = ActivityCategory::factory()->for($course)->create(['max_hours' => 60]);
    Storage::disk('local')->put('proofs/a.pdf', file_get_contents(base_path('tests/Browser/fixtures/certificado.pdf')));
    $first = Activity::factory()->for($student, 'student')->for($category, 'category')
        ->create(['title' => 'Primeira atividade', 'proof_path' => 'proofs/a.pdf', 'created_at' => now()->subDay()]);
    $second = Activity::factory()->for($student, 'student')->for($category, 'category')
        ->create(['title' => 'Segunda atividade', 'proof_path' => 'proofs/a.pdf']);

    $this->actingAs(coordinatorOf($course));

    // "Segunda atividade" já aparece na mini-coluna antes da tecla; o toast prova a validação e a URL prova o avanço
    $page = visit(route('coordinator.review.show', $first))->assertSee('Primeira atividade');
    $page->script("window.dispatchEvent(new KeyboardEvent('keydown', { key: 'v' }))");
    $page->assertSee('Atividade validada.')
        ->assertRoute('coordinator.review.show', ['activity' => $second])
        ->assertNoJavaScriptErrors();

    expect($first->fresh()->status)->toBe(ActivityStatus::Approved);
});
