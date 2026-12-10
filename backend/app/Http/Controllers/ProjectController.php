<?php

namespace App\Http\Controllers;

use App\Actions\Project\CreateProject;
use App\Actions\Project\DeleteProject;
use App\Actions\Project\UpdateProject;
use App\Enums\ProjectStatus;
use App\Http\Requests\Project\StoreProjectRequest;
use App\Http\Requests\Project\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ProjectController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('viewAny', Project::class);

        $user = $request->user();

        $projects = Project::query()
            ->visibleTo($user)
            ->where('status', $request->boolean('archived') ? '=' : '!=', ProjectStatus::Archived)
            ->with(['members' => fn ($members) => $members->whereKey($user->id)])
            ->orderBy('name')
            ->orderBy('id')
            ->paginate();

        return ProjectResource::collection($projects);
    }

    public function show(Request $request, Project $project): ProjectResource
    {
        Gate::authorize('view', $project);

        $project->loadExists([
            'joinRequests as join_requested' => fn ($requests) => $requests->where('user_id', $request->user()->id),
        ]);

        return new ProjectResource($project);
    }

    public function store(StoreProjectRequest $request, CreateProject $create): ProjectResource
    {
        $input = $request->validated();
        $project = $create->handle($input);

        return new ProjectResource($project);
    }

    public function update(UpdateProjectRequest $request, Project $project, UpdateProject $update): ProjectResource
    {
        $input = $request->validated();
        $project = $update->handle($project, $input);

        return new ProjectResource($project);
    }

    public function destroy(Project $project, DeleteProject $delete): Response
    {
        Gate::authorize('delete', $project);

        $delete->handle($project);

        return response()->noContent();
    }
}
