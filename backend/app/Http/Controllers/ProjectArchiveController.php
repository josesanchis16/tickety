<?php

namespace App\Http\Controllers;

use App\Actions\Project\ArchiveProject;
use App\Actions\Project\UnarchiveProject;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Support\Facades\Gate;

class ProjectArchiveController extends Controller
{
    public function store(Project $project, ArchiveProject $archive): ProjectResource
    {
        Gate::authorize('manage', $project);

        return new ProjectResource($archive->handle($project));
    }

    public function destroy(Project $project, UnarchiveProject $unarchive): ProjectResource
    {
        Gate::authorize('manage', $project);

        return new ProjectResource($unarchive->handle($project));
    }
}
