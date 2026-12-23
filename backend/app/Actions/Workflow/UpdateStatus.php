<?php

namespace App\Actions\Workflow;

use App\Enums\StatusCategory;
use App\Models\Project;
use App\Models\WorkflowStatus;
use Illuminate\Validation\ValidationException;

class UpdateStatus
{
    public function __construct(private EnsureStatusNameIsFree $ensureNameIsFree) {}

    /** @param  array<string, string>  $data  Validated input. */
    public function handle(Project $project, WorkflowStatus $status, array $data): WorkflowStatus
    {
        return $project->changeWorkflow(function () use ($project, $status, $data) {
            $status->refresh();

            if (isset($data['name'])) {
                $this->ensureNameIsFree->handle($project, $data['name'], $status->id);
            }

            $moves = isset($data['category']) && StatusCategory::from($data['category']) !== $status->category;

            if ($moves && $status->isLastOfItsCategory()) {
                throw ValidationException::withMessages(['category' => 'Every category needs at least one status.']);
            }

            $status->update($data);

            return $status;
        });
    }
}
