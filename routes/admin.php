<?php

use App\Http\Controllers\Admin\CoordinatorController;
use App\Http\Controllers\Admin\CourseController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::redirect('/', '/admin/cursos');

    Route::resource('cursos', CourseController::class)
        ->parameters(['cursos' => 'course'])
        ->names('courses')
        ->except('show');

    Route::resource('coordenadores', CoordinatorController::class)
        ->only(['index', 'create', 'store'])
        ->names('coordinators');
});
