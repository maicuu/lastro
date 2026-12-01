<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class EnsureEnrollmentApproved
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $enrollment = $user instanceof User ? $user->enrollment : null;

        if ($enrollment === null || ! $enrollment->isApproved()) {
            return to_route('student.waiting');
        }

        return $next($request);
    }
}
