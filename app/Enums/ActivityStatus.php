<?php

namespace App\Enums;

enum ActivityStatus: string
{
    case Pending = 'pending';
    case Approved = 'approved';
    case Rejected = 'rejected';

    public function label(): string
    {
        return match ($this) {
            self::Pending => 'Em análise',
            self::Approved => 'Validada',
            self::Rejected => 'Rejeitada',
        };
    }
}
