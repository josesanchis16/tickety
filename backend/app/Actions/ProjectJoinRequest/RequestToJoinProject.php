<?php

namespace App\Actions\ProjectJoinRequest;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;

class RequestToJoinProject
{
    /** @throws ConflictHttpException When a request is already pending. */
    public function handle(Project $project, User $user): void
    {
        try {
            DB::transaction(fn () => $project->joinRequests()->create(['user_id' => $user->id]));
        } catch (UniqueConstraintViolationException) {
            throw new ConflictHttpException('You have already asked to join this project.');
        }
    }
}
