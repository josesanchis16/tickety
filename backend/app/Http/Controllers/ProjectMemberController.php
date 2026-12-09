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
        // Loaded once here, so the resource does not query the caller's role for every row.
        $project->load(['members' => fn ($members) => $members->whereKey($request->user()->id)]);

        Gate::authorize('view', $project);

        return ProjectMemberResource::collection(
            $project->members()->orderBy('name')->orderBy('users.id')->paginate(),
        );
    }

    public function store(StoreProjectMemberRequest $request, Project $project, AddProjectMember $add): JsonResponse
    {
        $member = $add->handle($project, $request->validated('email'), $request->validated('role'));

        // The user already existed, so the resource would not answer 201 by itself.
        return (new ProjectMemberResource($member))->response()->setStatusCode(201);
    }

    public function update(UpdateProjectMemberRequest $request, Project $project, User $member, UpdateProjectMember $update): ProjectMemberResource
    {
        return new ProjectMemberResource($update->handle($project, $member, $request->validated('role')));
    }

    public function destroy(Project $project, User $member, RemoveProjectMember $remove): Response
    {
        Gate::authorize('update', $project);

        $remove->handle($project, $member);

        return response()->noContent();
    }
}
