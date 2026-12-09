<?php

namespace App\Actions\ProjectMember;

use App\Models\Project;
use App\Models\User;

class RemoveProjectMember
{
    public function handle(Project $project, User $member): void
    {
        $project->members()->detach($member);
    }
}
