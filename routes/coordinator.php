<?php

use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:coordinator'])->prefix('coordenacao')->name('coordinator.')->group(function () {
    Route::inertia('/', 'coordinator/dashboard')->name('dashboard');
});
