<?php

namespace App\Actions\Workflow;

use App\Models\Project;
use App\Models\WorkflowStatus;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class DeleteStatus
{
    /** @throws ConflictHttpException When it is the only status of its category. */
    public function handle(Project $project, WorkflowStatus $status): void
    {
        $project->changeWorkflow(function () use ($status) {
            $status->refresh();

            if ($status->isLastOfItsCategory()) {
                throw new ConflictHttpException('Every category needs at least one status.');
            }

            // Once tasks exist they must be moved to another status first (TKY-WFL-02).
            $status->delete();
        });
    }
}
