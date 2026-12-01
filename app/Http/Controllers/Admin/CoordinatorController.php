<?php

namespace App\Http\Controllers\Admin;

use App\Actions\CreateCoordinator;
use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Requests\CoordinatorRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class CoordinatorController extends Controller
{
    public function index(): Response
    {
        $coordinators = User::query()->where('role', Role::Coordinator)->with('coordinatedCourse')->orderBy('name')->get();

        return Inertia::render('admin/coordinators/index', [
            'coordinators' => $coordinators->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'course' => $user->coordinatedCourse?->name,
            ])->all(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/coordinators/create');
    }

    public function store(CoordinatorRequest $request, CreateCoordinator $create): RedirectResponse
    {
        $create->handle($request->string('name')->trim()->toString(), $request->string('email')->toString());
        Inertia::flash('toast', [
            'type' => 'success',
            'message' => config('mail.default') === 'log'
                ? 'Coordenador criado. Neste ambiente local, o e-mail com o link para definir a senha fica no log da aplicação.'
                : 'Coordenador criado. Enviamos a ele um link para definir a senha.',
        ]);

        return to_route('admin.coordinators.index');
    }
}
