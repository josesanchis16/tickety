<?php

namespace App\Http\Controllers;

use App\Actions\ProjectMember\AddProjectMember;
use App\Actions\ProjectMember\RemoveProjectMember;
use App\Actions\ProjectMember\UpdateProjectMember;
use App\Http\Requests\ProjectMember\StoreProjectMemberRequest;
use App\Http\Requests\ProjectMember\UpdateProjectMemberRequest;
use App\Http\Resources\ProjectMemberResource;
use App\Models\Project;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ProjectMemberController extends Controller
{
    public function index(Request $request, Project $project): AnonymousResourceCollection
    {
        Gate::authorize('view', $project);

        // Loaded once here, so the resource does not query the caller's role for every row.
        $project->load(['members' => fn ($members) => $members->whereKey($request->user()->id)]);

        $members = $project->members()->orderBy('name')->orderBy('users.id')->paginate();

        return ProjectMemberResource::collection($members);
    }

    public function store(StoreProjectMemberRequest $request, Project $project, AddProjectMember $add): JsonResponse
    {
        $input = $request->validated();
        $member = $add->handle($project, $input['email'], $input['role']);

        // The user already existed, so the resource would not answer 201 by itself.
        return (new ProjectMemberResource($member))->response()->setStatusCode(201);
    }

    public function update(UpdateProjectMemberRequest $request, Project $project, User $member, UpdateProjectMember $update): ProjectMemberResource
    {
        $input = $request->validated();
        $projectMember = $update->handle($project, $member, $input['role']);

        return new ProjectMemberResource($projectMember);
    }

    public function destroy(Project $project, User $member, RemoveProjectMember $remove): Response
    {
        Gate::authorize('update', $project);

        $remove->handle($project, $member);

        return response()->noContent();
    }
}
