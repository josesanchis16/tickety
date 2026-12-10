<?php

namespace App\Actions\Project;

use App\Enums\StatusCategory;
use App\Models\Project;
use App\Models\Workspace;
use Illuminate\Support\Facades\DB;

class CreateProject
{
    /** Name key in lang/{locale}/workflow.php => color and category, in board order. */
    private const DEFAULT_STATUSES = [
        'backlog' => ['#9a9db0', StatusCategory::Todo],
        'todo' => ['#5b6074', StatusCategory::Todo],
        'in_progress' => ['#c23b20', StatusCategory::InProgress],
        'in_review' => ['#2f6db5', StatusCategory::InProgress],
        'done' => ['#2f8f5b', StatusCategory::Done],
    ];

    /** @param  array<string, mixed>  $data  Validated input. */
    public function handle(array $data): Project
    {
        return DB::transaction(function () use ($data) {
            $project = Project::create($data);
            // The names are stored data, so they follow the workspace, not whoever creates it.
            $locale = Workspace::query()->value('locale') ?? config('app.locale');
            $position = 0;

            foreach (self::DEFAULT_STATUSES as $key => [$color, $category]) {
                $project->statuses()->create([
                    'name' => __("workflow.$key", [], $locale),
                    'color' => $color,
                    'category' => $category,
                    'position' => $position++,
                ]);
            }

            return $project;
        });
    }
}
