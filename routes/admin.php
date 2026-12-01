<?php

use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::redirect('/', '/admin/cursos');
    Route::inertia('cursos', 'admin/courses/index')->name('courses.index');
});
