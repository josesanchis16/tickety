<?php

namespace App\Http\Requests\Project;

use Closure;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/** Partial update: same rules as creating, applied to the fields that are sent. */
class UpdateProjectRequest extends StoreProjectRequest
{
    public function authorize(): bool
    {
        // authorize(), not can(): it keeps the policy's 404.
        Gate::authorize('update', $this->route('project'));

        return true;
    }

    /** The stored dates fill the gaps, so sending only one is still checked against the other. */
    public function validationData(): array
    {
        $project = $this->route('project');

        return [
            'starts_on' => $project->starts_on?->toDateString(),
            'due_on' => $project->due_on?->toDateString(),
            ...$this->all(),
        ];
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $project = $this->route('project');
        $rules = parent::rules();

        // shortcut: not locked against a task created at the same instant, lock the row when tasks exist (TKY-TSK-01).
        $rules['key'] = [
            'sometimes', 'required', 'string', 'regex:/\A[A-Z]{2,6}\z/',
            Rule::unique($project::class)->ignore($project),
            function (string $attribute, mixed $value, Closure $fail) use ($project) {
                if ($project->task_counter > 0 && $value !== $project->key) {
                    $fail('The key cannot change once the project has tasks.');
                }
            },
        ];
        $rules['name'] = ['sometimes', ...$rules['name']];

        return $rules;
    }
}
