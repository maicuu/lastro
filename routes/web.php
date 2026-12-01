<?php

use App\Http\Controllers\DemoLoginController;
use App\Http\Controllers\HomeController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

Route::post('demo/entrar/{role}', DemoLoginController::class)
    ->middleware('guest')
    ->whereIn('role', ['aluno', 'coordenacao', 'admin'])
    ->name('demo.login');

require __DIR__.'/student.php';
require __DIR__.'/coordinator.php';
require __DIR__.'/admin.php';
require __DIR__.'/settings.php';
