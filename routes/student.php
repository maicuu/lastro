<?php

use App\Http\Controllers\Student\WaitingController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:student'])->group(function () {
    Route::get('aguardando-aprovacao', WaitingController::class)->name('student.waiting');

    Route::middleware('enrollment.approved')->group(function () {
        Route::inertia('painel', 'student/dashboard')->name('student.dashboard');
    });
});
