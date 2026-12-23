<?php

namespace App\Actions\Task;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateTask
{
    public function handle(Project $project, User $reporter, string $title): Task
    {
        return DB::transaction(function () use ($project, $reporter, $title) {
            $project = Project::lockForUpdate()->findOrFail($project->id);
            $project->increment('task_counter');

            $status = $project->statuses()->firstOrFail();

            $task = $project->tasks()->make(['title' => $title]);
            $task->number = $project->task_counter;
            $task->position = $project->tasks()->where('status_id', $status->id)->max('position') + 1;
            $task->status()->associate($status);
            $task->reporter()->associate($reporter);
            $task->save();

            return $task;
        });
    }
}
