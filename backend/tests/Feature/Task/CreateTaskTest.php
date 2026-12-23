<?php

namespace Tests\Feature\Task;

use App\Actions\Project\CreateProject;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Who can create tasks is covered by ProjectPermissionTest. */
class CreateTaskTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->admin()->create();
        $this->actingAs($this->user);
    }

    /** Through the action, because the factory does not add the default statuses. */
    private function project(string $key = 'WEB'): Project
    {
        return app(CreateProject::class)->handle(['key' => $key, 'name' => $key]);
    }

    private function url(Project $project): string
    {
        return "/api/v1/projects/{$project->id}/tasks";
    }

    public function test_only_the_title_is_needed(): void
    {
        $project = $this->project();
        $backlog = $project->statuses()->first();

        $this->postJson($this->url($project), ['title' => 'Write the docs'])
            ->assertCreated()
            ->assertJsonPath('data.title', 'Write the docs')
            ->assertJsonPath('data.project_id', $project->id)
            ->assertJsonPath('data.number', 1)
            ->assertJsonPath('data.status.id', $backlog->id)
            ->assertJsonPath('data.reporter_id', $this->user->id);
    }

    public function test_the_server_decides_everything_but_the_title(): void
    {
        $project = $this->project();
        $other = $this->project('APP');

        $this->postJson($this->url($project), [
            'title' => 'Mine',
            'number' => 99,
            'project_id' => $other->id,
            'status_id' => $other->statuses()->first()->id,
            'reporter_id' => User::factory()->create()->id,
        ])
            ->assertCreated()
            ->assertJsonPath('data.number', 1)
            ->assertJsonPath('data.project_id', $project->id)
            ->assertJsonPath('data.status_id', $project->statuses()->first()->id)
            ->assertJsonPath('data.reporter_id', $this->user->id);
    }

    public function test_each_project_has_its_own_numbers(): void
    {
        $web = $this->project();
        $app = $this->project('APP');

        $this->postJson($this->url($web), ['title' => 'First'])->assertJsonPath('data.number', 1);
        $this->postJson($this->url($web), ['title' => 'Second'])->assertJsonPath('data.number', 2);
        $this->postJson($this->url($app), ['title' => 'First'])->assertJsonPath('data.number', 1);
    }

    public function test_the_number_of_a_deleted_task_is_not_reused(): void
    {
        $project = $this->project();
        $this->postJson($this->url($project), ['title' => 'Deleted']);
        Task::query()->delete();

        $this->postJson($this->url($project), ['title' => 'Next'])->assertJsonPath('data.number', 2);
    }

    public function test_a_failed_creation_leaves_no_gap(): void
    {
        $project = $this->project();
        Task::creating(fn () => throw new \RuntimeException('Failed on purpose.'));

        $this->postJson($this->url($project), ['title' => 'Fails'])->assertServerError();

        $this->assertSame(0, $project->refresh()->task_counter);
    }

    /** One connection cannot race with itself, so this checks the lock instead. */
    public function test_the_project_row_is_locked_while_numbering(): void
    {
        $project = $this->project();
        DB::enableQueryLog();

        $this->postJson($this->url($project), ['title' => 'Locked'])->assertCreated();

        $locks = array_filter(
            array_column(DB::getQueryLog(), 'query'),
            fn (string $query) => str_contains($query, '"projects"') && str_ends_with($query, 'for update'),
        );
        $this->assertCount(1, $locks);
    }

    public function test_new_tasks_go_to_the_end_of_the_column(): void
    {
        $project = $this->project();

        foreach (['First', 'Second', 'Third'] as $title) {
            $this->postJson($this->url($project), ['title' => $title])->assertCreated();
        }

        $this->assertSame(['First', 'Second', 'Third'], $project->tasks()->orderBy('position')->pluck('title')->all());
        $this->assertCount(3, $project->tasks()->distinct()->pluck('position'));
    }

    #[DataProvider('invalidTitles')]
    public function test_an_invalid_title_is_rejected(mixed $title): void
    {
        $project = $this->project();

        $this->postJson($this->url($project), ['title' => $title])->assertJsonValidationErrorFor('title');

        $this->assertSame(0, $project->refresh()->task_counter);
    }

    /** @return array<string, array{mixed}> */
    public static function invalidTitles(): array
    {
        return [
            'missing' => [null],
            'blank' => ['   '],
            'not text' => [['a']],
            'too long' => [str_repeat('a', 201)],
        ];
    }

    public function test_the_longest_title_is_accepted(): void
    {
        $this->postJson($this->url($this->project()), ['title' => str_repeat('ñ', 200)])->assertCreated();
    }

    public function test_an_archived_project_takes_no_tasks_even_from_admins(): void
    {
        $project = $this->project();
        $project->update(['status' => 'archived']);

        $this->postJson($this->url($project), ['title' => 'Late'])->assertForbidden();
    }

    public function test_an_unknown_project_is_not_found(): void
    {
        $this->postJson('/api/v1/projects/999999/tasks', ['title' => 'Lost'])->assertNotFound();
        $this->postJson('/api/v1/projects/abc/tasks', ['title' => 'Lost'])->assertNotFound();
    }
}
