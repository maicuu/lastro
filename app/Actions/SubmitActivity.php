<?php

namespace App\Actions;

use App\Enums\ActivityStatus;
use App\Models\Activity;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use RuntimeException;

final class SubmitActivity
{
    /**
     * @param  array{title: string, hours: int, activity_category_id: int}  $data
     */
    public function handle(User $student, array $data, UploadedFile $proof): Activity
    {
        $path = $proof->storeAs(
            "proofs/{$student->id}",
            Str::uuid()->toString().'.'.$proof->extension(),
            'local',
        );

        if ($path === false) {
            throw new RuntimeException('Não foi possível salvar o comprovante.');
        }

        return $student->activities()->create([
            'activity_category_id' => $data['activity_category_id'],
            'title' => $data['title'],
            'hours' => $data['hours'],
            'status' => ActivityStatus::Pending,
            'proof_path' => $path,
            'proof_original_name' => $proof->getClientOriginalName(),
            'proof_mime' => $proof->getMimeType() ?? 'application/octet-stream',
            'proof_size' => (int) $proof->getSize(),
        ]);
    }
}
