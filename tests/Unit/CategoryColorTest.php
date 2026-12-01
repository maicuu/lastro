<?php

use App\Enums\CategoryColor;

it('picks the first unused color', function () {
    expect(CategoryColor::next([CategoryColor::Cyan]))->toBe(CategoryColor::Yellow);
});

it('cycles when every color is in use', function () {
    expect(CategoryColor::next(CategoryColor::cases()))->toBe(CategoryColor::Cyan);
});
