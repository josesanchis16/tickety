<?php

namespace App\Actions\Project;

use App\Enums\ProjectStatus;
use App\Models\Project;

class ArchiveProject
{
    public function handle(Project $project): Project
    {
        // Running timers of the project must be stopped here once timers exist (TKY-PRJ-03).
        $project->update(['status' => ProjectStatus::Archived]);

        return $project;
    }
}
