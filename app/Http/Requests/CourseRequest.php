<?php

namespace App\Http\Requests;

use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class CourseRequest extends FormRequest
{
    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $course = $this->route('course');
        $courseId = $course instanceof Course ? $course->id : null;

        return [
            'name' => ['required', 'string', 'max:120', Rule::unique('courses', 'name')->ignore($courseId)],
            'required_hours' => ['required', 'integer', 'min:1', 'max:2000'],
            'coordinator_id' => [
                'nullable',
                'integer',
                Rule::exists('users', 'id')->where('role', 'coordinator'),
                Rule::unique('courses', 'coordinator_id')->ignore($courseId),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return ['name' => 'nome', 'required_hours' => 'carga horária exigida', 'coordinator_id' => 'coordenação'];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.unique' => 'Já existe um curso com este nome.',
            'coordinator_id.unique' => 'Este coordenador já coordena outro curso.',
        ];
    }

    /**
     * @return array{name: string, required_hours: int, coordinator_id: int|null}
     */
    public function payload(): array
    {
        return [
            'name' => $this->string('name')->trim()->toString(),
            'required_hours' => $this->integer('required_hours'),
            'coordinator_id' => $this->filled('coordinator_id') ? $this->integer('coordinator_id') : null,
        ];
    }
}
