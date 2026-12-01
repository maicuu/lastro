<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Http\Resources\ActivityResource;
use App\Progress\ProgressCalculator;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    public function __invoke(Request $request, ProgressCalculator $calculator): Response
    {
        $student = $this->currentUser($request);
        $activities = $student->activities()->oldest()->orderBy('id')->get();
        $selected = $request->integer('atividade');

        return Inertia::render('student/dashboard', [
            'progress' => $calculator->forStudent($student)->toArray(),
            'activities' => ActivityResource::collection($activities)->resolve(),
            'selectedId' => $activities->contains('id', $selected) ? $selected : null,
        ]);
    }
}
