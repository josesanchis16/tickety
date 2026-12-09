<?php

namespace App\Actions\Project;

use App\Models\Project;

class CreateProject
{
    /** @param  array<string, mixed>  $data  Validated input. */
    public function handle(array $data): Project
    {
        return Project::create($data);
    }
}
