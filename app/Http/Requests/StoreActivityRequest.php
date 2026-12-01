<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;

final class StoreActivityRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $user = $this->user();
        $courseId = $user instanceof User ? $user->enrollment?->course_id : null;

        return [
            'title' => ['required', 'string', 'min:3', 'max:150'],
            'hours' => ['required', 'integer', 'min:1', 'max:500'],
            'activity_category_id' => [
                'required',
                'integer',
                Rule::exists('activity_categories', 'id')->where('course_id', $courseId),
            ],
            'proof' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:10240'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'title' => 'título',
            'hours' => 'horas',
            'activity_category_id' => 'categoria',
            'proof' => 'comprovante',
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        $message = 'O comprovante deve ser PDF, JPG, PNG ou WEBP de até 10 MB.';

        return ['proof.mimes' => $message, 'proof.max' => $message];
    }

    public function proof(): UploadedFile
    {
        $file = $this->file('proof');
        abort_unless($file instanceof UploadedFile, 422);

        return $file;
    }
}
