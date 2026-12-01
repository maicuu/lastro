<?php

namespace App\Http\Requests;

use App\Models\ActivityCategory;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class CategoryRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $user = $this->user();
        $courseId = $user instanceof User ? $user->coordinatedCourse?->id : null;
        $category = $this->route('category');

        return [
            'name' => [
                'required',
                'string',
                'max:60',
                Rule::unique('activity_categories', 'name')
                    ->where('course_id', $courseId)
                    ->ignore($category instanceof ActivityCategory ? $category->id : null),
            ],
            'description' => ['nullable', 'string', 'max:200'],
            'max_hours' => ['nullable', 'integer', 'min:1', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['name' => 'nome', 'description' => 'descrição', 'max_hours' => 'teto de horas'];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return ['name.unique' => 'Já existe uma categoria com este nome no curso. Use outro nome.'];
    }

    /**
     * @return array{name: string, description: string|null, max_hours: int|null}
     */
    public function payload(): array
    {
        return [
            'name' => $this->string('name')->trim()->toString(),
            'description' => $this->filled('description') ? $this->string('description')->trim()->toString() : null,
            'max_hours' => $this->filled('max_hours') ? $this->integer('max_hours') : null,
        ];
    }
}
