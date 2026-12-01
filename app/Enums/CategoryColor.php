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
