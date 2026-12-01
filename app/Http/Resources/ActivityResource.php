<?php

namespace App\Http\Resources;

use App\Models\Activity;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Activity */
final class ActivityResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'hours' => $this->hours,
            'status' => $this->status->value,
            'statusLabel' => $this->status->label(),
            'categoryId' => $this->activity_category_id,
            'rejectionReason' => $this->rejection_reason,
            'unseen' => $this->hasUnseenDecision(),
            'submittedAt' => $this->created_at?->toIso8601String(),
            'reviewedAt' => $this->reviewed_at?->toIso8601String(),
            'proof' => [
                'url' => route('proofs.show', $this->id),
                'name' => $this->proof_original_name,
                'mime' => $this->proof_mime,
                'isImage' => str_starts_with($this->proof_mime, 'image/'),
            ],
        ];
    }
}
