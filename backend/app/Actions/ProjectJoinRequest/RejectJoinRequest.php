<?php

namespace App\Actions\ProjectJoinRequest;

use App\Models\ProjectJoinRequest;

class RejectJoinRequest
{
    public function handle(ProjectJoinRequest $joinRequest): void
    {
        $joinRequest->delete();
    }
}
