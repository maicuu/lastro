<?php

namespace App\Enums;

enum CategoryColor: string
{
    case Cyan = 'cyan';
    case Yellow = 'yellow';
    case Magenta = 'magenta';
    case Green = 'green';
    case Violet = 'violet';
    case Orange = 'orange';

    public function hex(): string
    {
        return match ($this) {
            self::Cyan => '#2B8CC4',
            self::Yellow => '#F2B705',
            self::Magenta => '#D94F8C',
            self::Green => '#3FA34D',
            self::Violet => '#7353BA',
            self::Orange => '#E8772E',
        };
    }

    /**
     * @param  array<int, self>  $used
     */
    public static function next(array $used): self
    {
        foreach (self::cases() as $color) {
            if (! in_array($color, $used, true)) {
                return $color;
            }
        }

        return self::cases()[count($used) % count(self::cases())];
    }
}
