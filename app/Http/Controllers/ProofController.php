<?php

namespace App\Http\Controllers;

use App\Models\Activity;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class ProofController extends Controller
{
    public function __invoke(Activity $activity): StreamedResponse
    {
        Gate::authorize('view', $activity);

        return Storage::disk('local')->response(
            $activity->proof_path,
            $activity->proof_original_name,
            ['Content-Type' => $activity->proof_mime, 'X-Content-Type-Options' => 'nosniff'],
            'inline',
        );
    }
}
