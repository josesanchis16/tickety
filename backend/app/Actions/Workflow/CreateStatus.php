<?php

namespace App\Actions\Workflow;

use App\Models\Project;
use App\Models\WorkflowStatus;

class CreateStatus
{
    public function __construct(private EnsureStatusNameIsFree $ensureNameIsFree) {}

    /** @param  array<string, string>  $data  Validated input. */
    public function handle(Project $project, array $data): WorkflowStatus
    {
        return $project->changeWorkflow(function () use ($project, $data) {
            $this->ensureNameIsFree->handle($project, $data['name']);

            $last = $project->statuses()->reorder()->max('position');

            return $project->statuses()->create([...$data, 'position' => $last === null ? 0 : $last + 1]);
        });
    }
}
