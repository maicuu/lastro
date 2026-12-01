<?php

namespace App\Reports;

use App\Models\User;
use App\Progress\ProgressCalculator;
use App\Support\PdfTempDir;
use Barryvdh\DomPDF\Facade\Pdf;
use Barryvdh\DomPDF\PDF as DomPdf;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

final class StudentReport
{
    public function __construct(private ProgressCalculator $calculator) {}

    public function stream(User $student): Response
    {
        return $this->pdf($student)->stream('relatorio-'.Str::slug($student->name).'.pdf');
    }

    public function pdf(User $student): DomPdf
    {
        $enrollment = $student->enrollment()->with('course')->firstOrFail();
        $progress = $this->calculator->forStudent($student);

        // mesma escala do fluxograma: piso de 40 h, ou o maior entre teto e horas validadas
        $scale = 40;
        foreach ($progress->categories as $category) {
            $scale = max($scale, $category->maxHours ?? 0, $category->approved);
        }

        return Pdf::loadView('pdf.report', [
            'institution' => config('lastro.institution'),
            'student' => $student,
            'enrollment' => $enrollment,
            'progress' => $progress,
            'scale' => $scale,
            'activities' => $student->activities()->with('category')->oldest()->orderBy('id')->get(),
            'issuedAt' => now(),
        ])->setPaper('a4')->setOptions(['enable_font_subsetting' => true, 'temp_dir' => PdfTempDir::path()], true);
    }
}
