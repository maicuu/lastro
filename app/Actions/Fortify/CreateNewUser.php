<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Enums\EnrollmentStatus;
use App\Enums\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'registration_number' => ['required', 'string', 'max:30', 'unique:enrollments,registration_number'],
            'course_id' => ['required', 'integer', 'exists:courses,id'],
            'password' => $this->passwordRules(),
        ], attributes: [
            'name' => 'nome',
            'email' => 'e-mail',
            'registration_number' => 'matrícula',
            'course_id' => 'curso',
            'password' => 'senha',
        ])->validate();

        return DB::transaction(function () use ($input): User {
            $user = User::create([
                'name' => $input['name'],
                'email' => $input['email'],
                'password' => $input['password'],
                'role' => Role::Student,
            ]);

            $user->enrollment()->create([
                'course_id' => (int) $input['course_id'],
                'registration_number' => $input['registration_number'],
                'status' => EnrollmentStatus::Pending,
            ]);

            return $user;
        });
    }
}
