<?php

namespace Tests\Feature\Task;

use App\Actions\Project\CreateProject;
use App\Actions\Task\CreateTask;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Who can list tasks is covered by ProjectPermissionTest. */
class ListTasksTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->admin()->create();
        $this->actingAs($this->user);
    }

    private function projectWithTasks(string $key, int $count): Project
    {
        $project = app(CreateProject::class)->handle(['key' => $key, 'name' => $key]);

        for ($i = 1; $i <= $count; $i++) {
            app(CreateTask::class)->handle($project, $this->user, "$key $i");
        }

        return $project;
    }

    private function url(Project $project): string
    {
        return "/api/v1/projects/{$project->id}/tasks";
    }

    public function test_it_lists_only_the_tasks_of_the_project_newest_first(): void
    {
        $web = $this->projectWithTasks('WEB', 3);
        $this->projectWithTasks('APP', 2);

        $response = $this->getJson($this->url($web))->assertOk();

        $this->assertSame(['WEB 3', 'WEB 2', 'WEB 1'], $response->json('data.*.title'));
    }

    public function test_each_task_carries_its_status(): void
    {
        $project = $this->projectWithTasks('WEB', 1);
        $status = $project->statuses()->first();

        $this->getJson($this->url($project))
            ->assertJsonPath('data.0.status.id', $status->id)
            ->assertJsonPath('data.0.status.name', $status->name)
            ->assertJsonPath('data.0.status.color', $status->color);
    }

    public function test_it_is_paginated(): void
    {
        $project = $this->projectWithTasks('WEB', 16);

        $this->getJson($this->url($project))
            ->assertJsonCount(15, 'data')
            ->assertJsonPath('meta.total', 16)
            ->assertJsonPath('meta.last_page', 2);
        $this->getJson($this->url($project).'?page=2')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.number', 1);
    }

    public function test_a_project_without_tasks_has_an_empty_list(): void
    {
        $this->getJson($this->url($this->projectWithTasks('WEB', 0)))->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_the_tasks_of_an_archived_project_can_still_be_read(): void
    {
        $project = $this->projectWithTasks('WEB', 1);
        $project->update(['status' => 'archived']);

        $this->getJson($this->url($project))->assertOk()->assertJsonCount(1, 'data');
    }
}
