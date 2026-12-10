<?php

namespace App\Actions\Project;

use App\Enums\ProjectStatus;
use App\Models\Project;

class UnarchiveProject
{
    public function handle(Project $project): Project
    {
        // A project that is not archived keeps its status.
        if ($project->status === ProjectStatus::Archived) {
            $project->update(['status' => ProjectStatus::Active]);
        }

        return $project;
    }
}
