<?php

namespace App\Policies;

use App\Enums\ProjectRole;
use App\Enums\ProjectStatus;
use App\Enums\ProjectVisibility;
use App\Enums\UserRole;
use App\Models\Project;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/** Projects a user cannot see answer 404, so private ones do not reveal that they exist. */
class ProjectPolicy
{
    /** The list itself is filtered by Project::visibleTo. */
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Project $project): Response
    {
        return $this->canSee($user, $project) ? Response::allow() : Response::denyAsNotFound();
    }

    public function create(User $user): bool
    {
        return $user->role === UserRole::Admin;
    }

    /** Admins and managers: archive, restore and see rates and emails, even when archived. */
    public function manage(User $user, Project $project): Response
    {
        $allowed = $user->role === UserRole::Admin || $project->roleOf($user) === ProjectRole::Manager;

        return $allowed ? Response::allow() : $this->deny($user, $project);
    }

    /** Settings and members. An archived project is read only for everyone. */
    public function update(User $user, Project $project): Response
    {
        $response = $this->manage($user, $project);

        return $response->allowed() && $project->status === ProjectStatus::Archived
            ? Response::deny('The project is archived.')
            : $response;
    }

    /** Asking to join. Admins already reach everything. */
    public function join(User $user, Project $project): Response
    {
        $allowed = $user->role !== UserRole::Admin
            && $project->status !== ProjectStatus::Archived
            && $project->visibility === ProjectVisibility::Internal
            && $project->roleOf($user) === null;

        return $allowed ? Response::allow() : $this->deny($user, $project);
    }

    public function delete(User $user, Project $project): Response
    {
        return $user->role === UserRole::Admin ? Response::allow() : $this->deny($user, $project);
    }

    public function createTask(User $user, Project $project): Response
    {
        $allowed = $user->role === UserRole::Admin
        || in_array($project->roleOf($user), [ProjectRole::Manager, ProjectRole::Member], true);

        if (! $allowed) {
            return $this->deny($user, $project);
        }

        return $project->status === ProjectStatus::Archived
        ? Response::deny('The project is archived.')
        : Response::allow();
    }

    private function canSee(User $user, Project $project): bool
    {
        return $user->role === UserRole::Admin
            || $project->visibility === ProjectVisibility::Internal
            || $project->roleOf($user) !== null;
    }

    private function deny(User $user, Project $project): Response
    {
        return $this->canSee($user, $project) ? Response::deny() : Response::denyAsNotFound();
    }
}
