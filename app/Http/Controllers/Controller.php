<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\User;
use Illuminate\Http\Request;

abstract class Controller
{
    protected function currentUser(Request $request): User
    {
        $user = $request->user();
        abort_unless($user instanceof User, 401);

        return $user;
    }

    protected function coordinatedCourse(Request $request): ?Course
    {
        return $this->currentUser($request)->coordinatedCourse;
    }

    protected function requireCoordinatedCourse(Request $request): Course
    {
        $course = $this->coordinatedCourse($request);
        abort_if($course === null, 403, 'Você ainda não coordena nenhum curso.');

        return $course;
    }
}
