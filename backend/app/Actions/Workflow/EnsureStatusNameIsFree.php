<?php

namespace App\Actions\Workflow;

use App\Models\Project;
use Illuminate\Validation\ValidationException;

/** Two columns with the same name could not be told apart. Call it inside changeWorkflow. */
class EnsureStatusNameIsFree
{
    public function handle(Project $project, string $name, ?int $exceptId = null): void
    {
        $taken = $project->statuses()
            ->whereRaw('lower(name) = ?', [mb_strtolower($name)])
            ->when($exceptId, fn ($statuses) => $statuses->whereKeyNot($exceptId))
            ->exists();

        if ($taken) {
            throw ValidationException::withMessages(['name' => 'The project already has a status with this name.']);
        }
    }
}
