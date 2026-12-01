<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProofController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

Route::get('comprovantes/{activity}', ProofController::class)
    ->middleware('auth')
    ->name('proofs.show');

require __DIR__.'/student.php';
require __DIR__.'/coordinator.php';
require __DIR__.'/admin.php';
require __DIR__.'/settings.php';
