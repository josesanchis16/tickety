<?php

namespace Tests\Feature\Project;

use App\Models\Project;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class WorkflowStatusTest extends TestCase
{
    use RefreshDatabase;

    private function installWorkspace(string $locale): void
    {
        Workspace::create([
            'name' => 'Acme',
            'locale' => $locale,
            'timezone' => 'Europe/Madrid',
            'week_starts_on' => 1,
            'currency' => 'EUR',
        ]);
    }

    /** @param  list<string>  $names */
    #[DataProvider('locales')]
    public function test_a_new_project_gets_the_default_statuses(string $locale, array $names): void
    {
        $this->installWorkspace($locale);
        $this->actingAs(User::factory()->admin()->create());

        $id = $this->postJson('/api/v1/projects', ['key' => 'WEB', 'name' => 'Website'])->json('data.id');

        $response = $this->getJson("/api/v1/projects/$id/statuses")->assertOk();
        $this->assertSame($names, $response->json('data.*.name'));
        $this->assertSame(['todo', 'todo', 'in_progress', 'in_progress', 'done'], $response->json('data.*.category'));
    }

    /** @return array<string, array{string, list<string>}> */
    public static function locales(): array
    {
        return [
            'english' => ['en', ['Backlog', 'To do', 'In progress', 'In review', 'Done']],
            'spanish' => ['es', ['Backlog', 'Por hacer', 'En curso', 'En revisión', 'Hecho']],
        ];
    }

    public function test_upgrading_gives_existing_projects_their_statuses(): void
    {
        $this->installWorkspace('es');
        $project = Project::factory()->create();
        $migration = require database_path('migrations/2026_12_10_000002_create_workflow_statuses_table.php');

        // tasks references workflow_statuses, so it has to go first.
        Schema::drop('tasks');
        $migration->down();
        $migration->up();

        $this->assertSame(
            ['Backlog', 'Por hacer', 'En curso', 'En revisión', 'Hecho'],
            $project->statuses()->pluck('name')->all(),
        );
    }
}
