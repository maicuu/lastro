<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Reports\StudentReport;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

final class ReportController extends Controller
{
    public function __invoke(Request $request, StudentReport $report): Response
    {
        return $report->stream($this->currentUser($request));
    }
}
