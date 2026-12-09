<?php

namespace App\Actions\ProjectMember;

use App\Models\Project;
use App\Models\User;

class UpdateProjectMember
{
    public function handle(Project $project, User $member, string $role): User
    {
        $project->members()->updateExistingPivot($member->id, ['role' => $role]);

        return $project->members()->findOrFail($member->id);
    }
}
