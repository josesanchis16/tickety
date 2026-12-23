<?php

namespace App\Http\Controllers;

use App\Actions\Workflow\CreateStatus;
use App\Actions\Workflow\DeleteStatus;
use App\Actions\Workflow\ReorderStatuses;
use App\Actions\Workflow\UpdateStatus;
use App\Http\Requests\Workflow\ReorderStatusesRequest;
use App\Http\Requests\Workflow\StoreStatusRequest;
use App\Http\Requests\Workflow\UpdateStatusRequest;
use App\Http\Resources\WorkflowStatusResource;
use App\Models\Project;
use App\Models\WorkflowStatus;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class WorkflowStatusController extends Controller
{
    /** Not paginated: a workflow is a handful of statuses and a board needs them all. */
    public function index(Project $project): AnonymousResourceCollection
    {
        Gate::authorize('view', $project);

        return WorkflowStatusResource::collection($project->statuses);
    }

    public function store(StoreStatusRequest $request, Project $project, CreateStatus $create): WorkflowStatusResource
    {
        return new WorkflowStatusResource($create->handle($project, $request->validated()));
    }

    public function update(UpdateStatusRequest $request, Project $project, WorkflowStatus $status, UpdateStatus $update): WorkflowStatusResource
    {
        return new WorkflowStatusResource($update->handle($project, $status, $request->validated()));
    }

    public function destroy(Project $project, WorkflowStatus $status, DeleteStatus $delete): Response
    {
        Gate::authorize('update', $project);

        $delete->handle($project, $status);

        return response()->noContent();
    }

    public function reorder(ReorderStatusesRequest $request, Project $project, ReorderStatuses $reorder): Response
    {
        $reorder->handle($project, $request->validated('ids'));

        return response()->noContent();
    }
}
