<?php

namespace App\Actions;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Support\Facades\Password as PasswordBroker;
use Illuminate\Support\Str;

final class CreateCoordinator
{
    public function handle(string $name, string $email): User
    {
        $user = User::create([
            'name' => $name,
            'email' => $email,
            'password' => Str::password(32),
            'role' => Role::Coordinator,
        ]);

        PasswordBroker::sendResetLink(['email' => $email]);

        return $user;
    }
}
