<?php

namespace App\Http\Controllers;

use App\Actions\Task\CreateTask;
use App\Http\Requests\Task\StoreTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Project;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

class TaskController extends Controller
{
    public function index(Project $project): AnonymousResourceCollection
    {
        Gate::authorize('view', $project);

        $tasks = $project->tasks()->with('status')
            ->orderByDesc('number')
            ->paginate();

        return TaskResource::collection($tasks);
    }

    public function store(StoreTaskRequest $request, Project $project, CreateTask $create): TaskResource
    {
        $input = $request->validated();
        $task = $create->handle($project, $request->user(), $input['title']);

        return new TaskResource($task);
    }
}
