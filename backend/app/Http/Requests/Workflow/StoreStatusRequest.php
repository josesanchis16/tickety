<?php

namespace App\Http\Requests\Workflow;

use App\Enums\StatusCategory;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class StoreStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        // authorize(), not can(): it keeps the policy's 404.
        Gate::authorize('update', $this->route('project'));

        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:50'],
            'color' => ['required', 'string', 'hex_color', 'size:7'],
            'category' => ['required', Rule::enum(StatusCategory::class)],
        ];
    }
}
