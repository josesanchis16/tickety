<?php

namespace App\Http\Controllers;

use App\Actions\Project\CreateProject;
use App\Actions\Project\DeleteProject;
use App\Actions\Project\UpdateProject;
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

        return ProjectResource::collection(
            Project::query()
                ->visibleTo($user)
                ->with(['members' => fn ($members) => $members->whereKey($user->id)])
                ->orderBy('name')
                ->orderBy('id')
                ->paginate(),
        );
    }

    public function show(Project $project): ProjectResource
    {
        Gate::authorize('view', $project);

        return new ProjectResource($project);
    }

    public function store(StoreProjectRequest $request, CreateProject $create): ProjectResource
    {
        return new ProjectResource($create->handle($request->validated()));
    }

    public function update(UpdateProjectRequest $request, Project $project, UpdateProject $update): ProjectResource
    {
        return new ProjectResource($update->handle($project, $request->validated()));
    }

    public function destroy(Project $project, DeleteProject $delete): Response
    {
        Gate::authorize('delete', $project);

        $delete->handle($project);

        return response()->noContent();
    }
}
