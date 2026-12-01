<?php

namespace App\Progress;

final readonly class StudentProgress
{
    /**
     * @param  list<CategoryProgress>  $categories
     */
    public function __construct(
        public int $required,
        public int $counted,
        public int $remaining,
        public int $percent,
        public bool $completed,
        public array $categories,
    ) {}

    public function category(int $id): ?CategoryProgress
    {
        foreach ($this->categories as $category) {
            if ($category->id === $id) {
                return $category;
            }
        }

        return null;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'required' => $this->required,
            'counted' => $this->counted,
            'remaining' => $this->remaining,
            'percent' => $this->percent,
            'completed' => $this->completed,
            'categories' => array_map(fn (CategoryProgress $category) => $category->toArray(), $this->categories),
        ];
    }
}
