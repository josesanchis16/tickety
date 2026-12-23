<?php

namespace App\Actions\Workflow;

use App\Models\Project;
use App\Models\WorkflowStatus;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class DeleteStatus
{
    /**
     * @throws ConflictHttpException When it has tasks or is the only status of its category.
     */
    public function handle(Project $project, WorkflowStatus $status): void
    {
        $project->changeWorkflow(function () use ($project, $status) {
            $status->refresh();

            if ($status->isLastOfItsCategory()) {
                throw new ConflictHttpException('Every category needs at least one status.');
            }

            // Moving them to another status is still to come (TKY-WFL-02)
            if ($project->tasks()->where('status_id', $status->id)->exists()) {
                throw new ConflictHttpException('A status with tasks cannot be deleted.');
            }

            $status->delete();
        });
    }
}
