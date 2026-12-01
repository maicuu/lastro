<?php

namespace App\Progress;

use App\Enums\CategoryColor;

final readonly class CategoryProgress
{
    public function __construct(
        public int $id,
        public string $name,
        public ?string $description,
        public CategoryColor $color,
        public ?int $maxHours,
        public int $approved,
        public int $pending,
        public int $counted,
        public int $excess,
        public ?int $remainingCapacity,
    ) {}

    /**
     * @return array{id: int, name: string, description: string|null, color: string, maxHours: int|null, approved: int, pending: int, counted: int, excess: int, remainingCapacity: int|null}
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'color' => $this->color->value,
            'maxHours' => $this->maxHours,
            'approved' => $this->approved,
            'pending' => $this->pending,
            'counted' => $this->counted,
            'excess' => $this->excess,
            'remainingCapacity' => $this->remainingCapacity,
        ];
    }
}
