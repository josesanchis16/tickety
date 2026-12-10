<?php

namespace App\Http\Controllers;

use App\Actions\ProjectJoinRequest\ApproveJoinRequest;
use App\Actions\ProjectJoinRequest\RejectJoinRequest;
use App\Actions\ProjectJoinRequest\RequestToJoinProject;
use App\Http\Resources\ProjectJoinRequestResource;
use App\Models\Project;
use App\Models\ProjectJoinRequest;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ProjectJoinRequestController extends Controller
{
    public function index(Project $project): AnonymousResourceCollection
    {
        Gate::authorize('update', $project);

        $requests = $project->joinRequests()->with('user')->oldest()->orderBy('id')->paginate();

        return ProjectJoinRequestResource::collection($requests);
    }

    public function store(Request $request, Project $project, RequestToJoinProject $join): Response
    {
        Gate::authorize('join', $project);

        $join->handle($project, $request->user());

        return response()->noContent(201);
    }

    public function approve(Project $project, ProjectJoinRequest $joinRequest, ApproveJoinRequest $approve): Response
    {
        Gate::authorize('update', $project);

        $approve->handle($joinRequest);

        return response()->noContent();
    }

    public function destroy(Project $project, ProjectJoinRequest $joinRequest, RejectJoinRequest $reject): Response
    {
        Gate::authorize('update', $project);

        $reject->handle($joinRequest);

        return response()->noContent();
    }
}
