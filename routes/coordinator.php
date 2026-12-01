<?php

use App\Http\Controllers\Coordinator\CategoryController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:coordinator'])->prefix('coordenacao')->name('coordinator.')->group(function () {
    Route::inertia('/', 'coordinator/dashboard')->name('dashboard');

    Route::resource('categorias', CategoryController::class)
        ->parameters(['categorias' => 'category'])
        ->names('categories')
        ->except('show');
});
