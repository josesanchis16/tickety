<?php

namespace App\Http\Controllers;

use App\Http\Resources\WorkflowStatusResource;
use App\Models\Project;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class WorkflowStatusController extends Controller
{
    /** Not paginated: a workflow is a handful of statuses and a board needs them all. */
    public function index(Project $project): AnonymousResourceCollection
    {
        Gate::authorize('view', $project);

        return WorkflowStatusResource::collection($project->statuses);
    }
}
