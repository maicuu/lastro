<?php

use App\Http\Controllers\Coordinator\ReviewController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:coordinator'])->prefix('coordenacao')->name('coordinator.')->group(function () {
    Route::inertia('/', 'coordinator/dashboard')->name('dashboard');
    Route::get('revisao/{activity}', [ReviewController::class, 'show'])->name('review.show');
    Route::post('revisao/{activity}/validar', [ReviewController::class, 'approve'])->name('review.approve');
    Route::post('revisao/{activity}/rejeitar', [ReviewController::class, 'reject'])->name('review.reject');
});
