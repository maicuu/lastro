<?php

use App\Http\Controllers\Coordinator\CategoryController;
use App\Http\Controllers\Coordinator\DashboardController;
use App\Http\Controllers\Coordinator\EnrollmentController;
use App\Http\Controllers\Coordinator\ReviewController;
use App\Http\Controllers\Coordinator\StudentController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:coordinator'])->prefix('coordenacao')->name('coordinator.')->group(function () {
    Route::get('/', DashboardController::class)->name('dashboard');
    Route::post('matriculas/{enrollment}/aprovar', [EnrollmentController::class, 'approve'])->name('enrollments.approve');
    Route::post('matriculas/{enrollment}/recusar', [EnrollmentController::class, 'reject'])->name('enrollments.reject');
    Route::get('alunos', [StudentController::class, 'index'])->name('students.index');
    Route::get('alunos/{student}', [StudentController::class, 'show'])->name('students.show');
    Route::get('alunos/{student}/relatorio', [StudentController::class, 'report'])->name('students.report');
    Route::get('revisao/{activity}', [ReviewController::class, 'show'])->name('review.show');
    Route::post('revisao/{activity}/validar', [ReviewController::class, 'approve'])->name('review.approve');
    Route::post('revisao/{activity}/rejeitar', [ReviewController::class, 'reject'])->name('review.reject');

    Route::resource('categorias', CategoryController::class)
        ->parameters(['categorias' => 'category'])
        ->names('categories')
        ->except('show');
});
