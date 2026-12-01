<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

final class DemoLoginController extends Controller
{
    public const ACCOUNTS = [
        'aluno' => 'aluna@lastro.test',
        'coordenacao' => 'coordenacao@lastro.test',
        'admin' => 'admin@lastro.test',
    ];

    public function __invoke(Request $request, string $role): RedirectResponse
    {
        abort_unless(config('lastro.demo') === true, 404);

        $user = User::query()->where('email', self::ACCOUNTS[$role] ?? '')->first();
        abort_if($user === null, 404, 'Rode php artisan migrate:fresh --seed para criar as contas de demonstração.');

        Auth::login($user);
        $request->session()->regenerate();

        return to_route('home');
    }
}
