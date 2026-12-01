<?php

use App\Http\Controllers\HomeController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');

require __DIR__.'/student.php';
require __DIR__.'/coordinator.php';
require __DIR__.'/admin.php';
require __DIR__.'/settings.php';
