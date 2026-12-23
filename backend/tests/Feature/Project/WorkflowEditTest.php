<?php

namespace Tests\Feature\Project;

use App\Actions\Project\CreateProject;
use App\Actions\Task\CreateTask;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkflowEditTest extends TestCase
{
    use RefreshDatabase;

    private Project $project;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->admin()->create());
        $this->project = app(CreateProject::class)->handle(['key' => 'WEB', 'name' => 'Website']);
    }

    private function url(string $path = ''): string
    {
        return "/api/v1/projects/{$this->project->id}/statuses$path";
    }

    private function id(string $name): int
    {
        return $this->project->statuses()->where('name', $name)->value('id');
    }

    /** @return list<string> */
    private function names(): array
    {
        return $this->project->statuses()->pluck('name')->all();
    }

    public function test_a_status_is_added_at_the_end_and_edited(): void
    {
        $id = $this->postJson($this->url(), ['name' => 'Blocked', 'color' => '#8a5a00', 'category' => 'in_progress'])
            ->assertCreated()
            ->json('data.id');
        $this->patchJson($this->url("/$id"), ['name' => 'On hold', 'category' => 'todo'])
            ->assertOk()
            ->assertJsonPath('data.color', '#8a5a00')
            ->assertJsonPath('data.category', 'todo');

        $this->assertSame(['Backlog', 'To do', 'In progress', 'In review', 'Done', 'On hold'], $this->names());
    }

    public function test_names_are_unique_in_a_project_whatever_the_case(): void
    {
        $this->postJson($this->url(), ['name' => 'DONE', 'color' => '#000000', 'category' => 'done'])
            ->assertJsonValidationErrorFor('name');
        $this->patchJson($this->url('/'.$this->id('To do')), ['name' => 'done'])->assertJsonValidationErrorFor('name');
        // Its own name, in another case, is not a clash.
        $this->patchJson($this->url('/'.$this->id('Done')), ['name' => 'DONE'])->assertOk();
    }

    public function test_every_category_keeps_at_least_one_status(): void
    {
        $done = $this->id('Done');

        $this->deleteJson($this->url("/$done"))->assertConflict();
        $this->patchJson($this->url("/$done"), ['category' => 'todo'])->assertJsonValidationErrorFor('category');
        $this->deleteJson($this->url('/'.$this->id('In review')))->assertNoContent();
        $this->deleteJson($this->url('/'.$this->id('In progress')))->assertConflict();
    }

    public function test_a_status_with_tasks_is_not_deleted(): void
    {
        // New tasks go to the first status. Its category has another one, so only the task blocks it.
        $task = app(CreateTask::class)->handle($this->project, User::factory()->create(), 'Blocks it');
        $backlog = $this->url("/{$task->status_id}");

        $this->deleteJson($backlog)->assertConflict();
        $this->assertContains('Backlog', $this->names());

        $task->delete();
        $this->deleteJson($backlog)->assertNoContent();
        $this->assertNotContains('Backlog', $this->names());
    }

    public function test_the_statuses_are_reordered(): void
    {
        $ids = array_reverse($this->project->statuses()->pluck('id')->all());

        $this->putJson($this->url('/order'), ['ids' => $ids])->assertNoContent();

        $this->assertSame(['Done', 'In review', 'In progress', 'To do', 'Backlog'], $this->names());
    }

    public function test_an_outdated_or_foreign_order_is_rejected(): void
    {
        $ids = $this->project->statuses()->pluck('id')->all();
        $foreign = app(CreateProject::class)->handle(['key' => 'APP', 'name' => 'App'])->statuses()->value('id');

        $this->putJson($this->url('/order'), ['ids' => array_slice($ids, 1)])->assertJsonValidationErrorFor('ids');
        $this->putJson($this->url('/order'), ['ids' => [...array_slice($ids, 1), $foreign]])->assertJsonValidationErrorFor('ids');
        $this->patchJson($this->url("/$foreign"), ['name' => 'Mine'])->assertNotFound();
    }
}
