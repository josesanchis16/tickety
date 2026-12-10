<?php

namespace App\Actions\ProjectMember;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AddProjectMember
{
    /** @throws ValidationException When nobody has that email, or they are already a member. */
    public function handle(Project $project, string $email, string $role): User
    {
        $user = User::query()->whereRaw('lower(email) = ?', [mb_strtolower($email)])->first()
            ?? throw ValidationException::withMessages(['email' => 'No user has this email.']);

        try {
            // The unique index decides, so two requests at once cannot both add them.
            DB::transaction(function () use ($project, $user, $role) {
                $project->members()->attach($user, ['role' => $role]);
                $project->joinRequests()->where('user_id', $user->id)->delete();
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages(['email' => 'This user is already a member.']);
        }

        return $project->members()->findOrFail($user->id);
    }
}
