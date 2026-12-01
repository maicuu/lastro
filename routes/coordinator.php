<?php

use App\Http\Controllers\Coordinator\CategoryController;
use App\Http\Controllers\Coordinator\DashboardController;
use App\Http\Controllers\Coordinator\EnrollmentController;
use App\Http\Controllers\Coordinator\ReviewController;
use App\Http\Controllers\Coordinator\StudentController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth', 'role:coordinator'])->prefix('coordenacao')->name('coordinator.')->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');
    Route::post('matriculas/{enrollment}/aprovar', [EnrollmentController::class, 'approve'])->name('enrollments.approve');
    Route::post('matriculas/{enrollment}/recusar', [EnrollmentController::class, 'reject'])->name('enrollments.reject');
    Route::get('alunos', [StudentController::class, 'index'])->name('students.index');
    Route::get('alunos/{student}', [StudentController::class, 'show'])->name('students.show');
    Route::get('alunos/{student}/relatorio', [StudentController::class, 'report'])->name('students.report');
    // o aluno pode retirar o envio enquanto ele está aberto na revisão (ou já
    // pré-carregado como o próximo): volta para a fila em vez de dar 404
    $withdrawn = function (): RedirectResponse {
        Inertia::flash('toast', ['type' => 'info', 'message' => 'Esta atividade não está mais na fila: o aluno retirou o envio.']);

        return to_route('coordinator.dashboard');
    };

    Route::get('revisao/{activity}', [ReviewController::class, 'show'])->name('review.show')->missing($withdrawn);
    Route::post('revisao/{activity}/validar', [ReviewController::class, 'approve'])->name('review.approve')->missing($withdrawn);
    Route::post('revisao/{activity}/rejeitar', [ReviewController::class, 'reject'])->name('review.reject')->missing($withdrawn);

    Route::resource('categorias', CategoryController::class)
        ->parameters(['categorias' => 'category'])
        ->names('categories')
        ->except('show');
});
