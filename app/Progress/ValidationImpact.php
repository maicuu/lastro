<?php

namespace App\Progress;

final readonly class ValidationImpact
{
    public function __construct(
        public int $hours,
        public int $wouldCount,
        public int $wouldExceed,
    ) {}

    /**
     * @return array{hours: int, wouldCount: int, wouldExceed: int}
     */
    public function toArray(): array
    {
        return [
            'hours' => $this->hours,
            'wouldCount' => $this->wouldCount,
            'wouldExceed' => $this->wouldExceed,
        ];
    }
}
