<?php

namespace App\Enums;

enum Role: string
{
    case Student = 'student';
    case Coordinator = 'coordinator';
    case Admin = 'admin';

    public function label(): string
    {
        return match ($this) {
            self::Student => 'Aluno',
            self::Coordinator => 'Coordenação',
            self::Admin => 'Administração',
        };
    }

    public function homeRoute(): string
    {
        return match ($this) {
            self::Student => 'student.dashboard',
            self::Coordinator => 'coordinator.dashboard',
            self::Admin => 'admin.courses.index',
        };
    }
}
