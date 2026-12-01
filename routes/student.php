<?php

use App\Http\Controllers\Student\ActivityController;
use App\Http\Controllers\Student\ActivitySeenController;
use App\Http\Controllers\Student\DashboardController;
use App\Http\Controllers\Student\ReportController;
use App\Http\Controllers\Student\WaitingController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:student'])->group(function () {
    Route::get('aguardando-aprovacao', WaitingController::class)->name('student.waiting');

    Route::middleware('enrollment.approved')->group(function () {
        Route::get('painel', DashboardController::class)->name('student.dashboard');
        Route::get('relatorio', ReportController::class)->name('student.report');
        Route::patch('atividades/{activity}/visto', ActivitySeenController::class)->name('student.activities.seen');

        Route::get('atividades/nova', [ActivityController::class, 'create'])->name('student.activities.create');
        Route::post('atividades', [ActivityController::class, 'store'])->name('student.activities.store');
        Route::delete('atividades/{activity}', [ActivityController::class, 'destroy'])->name('student.activities.destroy');
    });
});
