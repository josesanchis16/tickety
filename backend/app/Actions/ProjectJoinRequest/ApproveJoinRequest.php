<?php

namespace App\Actions\ProjectJoinRequest;

use App\Enums\ProjectRole;
use App\Models\ProjectJoinRequest;
use Illuminate\Support\Facades\DB;

class ApproveJoinRequest
{
    public function handle(ProjectJoinRequest $joinRequest): void
    {
        DB::transaction(function () use ($joinRequest) {
            // Ignored if they became a member meanwhile, so their role is not overwritten.
            DB::table('project_members')->insertOrIgnore([
                'project_id' => $joinRequest->project_id,
                'user_id' => $joinRequest->user_id,
                'role' => ProjectRole::Member->value,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $joinRequest->delete();
        });
    }
}
