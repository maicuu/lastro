<?php

use App\Models\Activity;
use App\Models\ActivityCategory;
use App\Progress\ProgressCalculator;
use App\Reports\StudentReport;
use Dompdf\Frame;

beforeEach(function () {
    $this->course = makeCourse();
    $this->student = approvedStudent($this->course);
    $category = ActivityCategory::factory()->for($this->course)->create(['name' => 'Extensão', 'max_hours' => 60]);
    Activity::factory()->approved()->for($this->student, 'student')->for($category, 'category')->create(['hours' => 70]);
});

it('streams the report to the student', function () {
    $response = $this->actingAs($this->student)->get(route('student.report'));

    $response->assertOk()->assertHeader('Content-Type', 'application/pdf');
    expect($response->getContent())->toStartWith('%PDF');
});

it('renders with a writable temp dir inside storage, not the system one', function () {
    // `php artisan serve` no Windows não repassa TEMP/TMP: o temp do sistema fica inutilizável
    $dompdf = app(StudentReport::class)->pdf($this->student)->getDomPDF();
    $tempDir = $dompdf->getOptions()->getTempDir();

    expect($tempDir)
        ->toStartWith(storage_path())
        ->and(is_dir($tempDir))->toBeTrue()
        ->and(is_writable($tempDir))->toBeTrue()
        // é o canvas (Cpdf) que usa o diretório ao subsetar fontes; ele guarda a própria cópia
        ->and($dompdf->getCanvas()->get_cpdf()->tmp)->toBe($tempDir)
        ->and($dompdf->getOptions()->getIsFontSubsettingEnabled())->toBeTrue();
});

it('streams the report to the coordinator of the course', function () {
    $this->actingAs(coordinatorOf($this->course))
        ->get(route('coordinator.students.report', $this->student))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/pdf');
});

it('hides the report from coordinators of other courses', function () {
    $this->actingAs(coordinatorOf(makeCourse()))
        ->get(route('coordinator.students.report', $this->student))
        ->assertForbidden();
});

it('keeps the student report route away from other roles', function () {
    $this->actingAs(coordinatorOf($this->course))->get(route('student.report'))->assertForbidden();
});

describe('with long unbroken text', function () {
    beforeEach(function () {
        $category = ActivityCategory::factory()->for($this->course)->create(['name' => 'Ensino', 'max_hours' => 80]);
        Activity::factory()
            ->rejected('Código https://exemplo.edu.br/verificacao/'.str_repeat('a1b2c3d4', 25).' não confere.')
            ->for($this->student, 'student')
            ->for($category, 'category')
            ->create(['title' => str_repeat('T', 150)]);
    });

    it('still streams the report', function () {
        $response = $this->actingAs($this->student)->get(route('student.report'));

        $response->assertOk()->assertHeader('Content-Type', 'application/pdf');
        expect($response->getContent())->toStartWith('%PDF');
    });

    it('keeps every box inside the printable width', function () {
        $right = 0.0;
        $pdf = app(StudentReport::class)->pdf($this->student);
        $pdf->getDomPDF()->setCallbacks([[
            'event' => 'begin_frame',
            'f' => function (Frame $frame) use (&$right) {
                $box = $frame->get_border_box();
                $right = max($right, $box['x'] + $box['w']);
            },
        ]]);
        $pdf->output();

        // A4 (595.28 pt) menos a margem direita de 18 mm
        $limit = 595.28 - 18 / 25.4 * 72;

        expect($right)->toBeGreaterThan(400)->toBeLessThanOrEqual($limit + 1);
    });

    it('lays the activities table out with fixed columns', function () {
        $html = view('pdf.report', [
            'institution' => 'Faculdade',
            'student' => $this->student,
            'enrollment' => $this->student->enrollment()->with('course')->firstOrFail(),
            'progress' => app(ProgressCalculator::class)->forStudent($this->student),
            'scale' => 80,
            'activities' => $this->student->activities()->with('category')->get(),
            'issuedAt' => now(),
        ])->render();

        expect($html)
            ->toContain('table.activities { table-layout: fixed; }')
            ->toContain('word-wrap: break-word')
            ->toContain('<table class="activities">');
    });
});
