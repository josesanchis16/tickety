<?php

namespace App\Actions\Project;

use App\Models\Project;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class DeleteProject
{
    /**
     * Tracked time must be kept, so a project that ever had tasks can only be archived.
     *
     * @throws ConflictHttpException
     */
    public function handle(Project $project): void
    {
        // One statement, so a task numbered in the meantime is not lost.
        $deleted = Project::query()->whereKey($project->id)->where('task_counter', 0)->delete();

        if (! $deleted) {
            throw new ConflictHttpException('A project with tasks cannot be deleted. Archive it instead.');
        }
    }
}
