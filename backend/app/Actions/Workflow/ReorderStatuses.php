<?php

namespace App\Actions\Workflow;

use App\Models\Project;
use Illuminate\Validation\ValidationException;

class ReorderStatuses
{
    /**
     * @param  list<int>  $ids  Every status of the project, in the new order.
     *
     * @throws ValidationException When the list is not the project's current statuses.
     */
    public function handle(Project $project, array $ids): void
    {
        $project->changeWorkflow(function () use ($project, $ids) {
            $current = $project->statuses()->pluck('id')->all();

            if (count($ids) !== count($current) || array_diff($current, $ids) !== []) {
                throw ValidationException::withMessages(['ids' => 'The statuses have changed. Reload and try again.']);
            }

            foreach ($ids as $position => $id) {
                $project->statuses()->whereKey($id)->update(['position' => $position]);
            }
        });
    }
}
