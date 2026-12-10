<?php

namespace App\Http\Requests\Project;

use App\Enums\ProjectStatus;
use App\Enums\ProjectVisibility;
use App\Models\Project;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Project::class);
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('key'))) {
            $this->merge(['key' => strtoupper($this->input('key'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'key' => ['required', 'string', 'regex:/\A[A-Z]{2,6}\z/', Rule::unique(Project::class)],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'color' => ['sometimes', 'string', 'hex_color', 'size:7'],
            'starts_on' => ['nullable', 'date_format:Y-m-d'],
            'due_on' => [
                'nullable',
                'date_format:Y-m-d',
                // The rule fails against a missing date, and both dates are optional.
                ...(filled($this->validationData()['starts_on'] ?? null) ? ['after_or_equal:starts_on'] : []),
            ],
            'client' => ['nullable', 'string', 'max:255'],
            // Archiving has its own endpoint.
            'status' => ['sometimes', Rule::enum(ProjectStatus::class)->except(ProjectStatus::Archived)],
            'visibility' => ['sometimes', Rule::enum(ProjectVisibility::class)],
            'default_rate' => ['nullable', 'numeric', 'decimal:0,2', 'min:0', 'max:99999999.99'],
        ];
    }
}
