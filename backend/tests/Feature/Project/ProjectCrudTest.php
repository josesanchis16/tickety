<?php

namespace Tests\Feature\Project;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProjectCrudTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): void
    {
        $this->actingAs(User::factory()->admin()->create());
    }

    public function test_an_admin_creates_a_project_with_defaults(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/projects', ['key' => 'web', 'name' => 'Website'])
            ->assertCreated()
            ->assertJsonPath('data.key', 'WEB')
            ->assertJsonPath('data.status', 'active')
            ->assertJsonPath('data.color', '#6366f1');
    }

    public function test_an_admin_lists_shows_updates_and_deletes(): void
    {
        $this->actingAsAdmin();
        $project = Project::factory()->create();
        $url = "/api/v1/projects/{$project->id}";

        $this->getJson('/api/v1/projects')->assertOk()->assertJsonPath('meta.total', 1);
        $this->getJson($url)->assertOk()->assertJsonPath('data.key', $project->key);

        $this->patchJson($url, [
            'name' => 'Renamed',
            'status' => 'paused',
            'starts_on' => '2027-01-01',
            'due_on' => '2027-02-01',
            'default_rate' => 45.5,
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Renamed')
            ->assertJsonPath('data.status', 'paused')
            ->assertJsonPath('data.due_on', '2027-02-01')
            ->assertJsonPath('data.default_rate', '45.50');

        $this->deleteJson($url)->assertNoContent();
        $this->assertDatabaseCount('projects', 0);
    }

    public function test_a_non_numeric_id_is_not_found(): void
    {
        $this->actingAsAdmin();

        $this->getJson('/api/v1/projects/abc')->assertNotFound();
    }

    /** @param  array<string, mixed>  $input */
    #[DataProvider('invalidInput')]
    public function test_it_rejects_invalid_input(array $input, string $field): void
    {
        $this->actingAsAdmin();
        Project::factory()->create(['key' => 'WEB']);

        $this->postJson('/api/v1/projects', ['key' => 'APP', 'name' => 'App', ...$input])
            ->assertUnprocessable()
            ->assertJsonValidationErrorFor($field);
    }

    /** @return array<string, array{array<string, mixed>, string}> */
    public static function invalidInput(): array
    {
        return [
            'key too short' => [['key' => 'A'], 'key'],
            'key too long' => [['key' => 'ABCDEFG'], 'key'],
            'key with digits' => [['key' => 'AB1'], 'key'],
            'key taken in another case' => [['key' => 'web'], 'key'],
            'missing name' => [['name' => ''], 'name'],
            'short hex color' => [['color' => '#fff'], 'color'],
            'unknown status' => [['status' => 'done'], 'status'],
            'due before start' => [['starts_on' => '2027-02-01', 'due_on' => '2027-01-01'], 'due_on'],
            'negative rate' => [['default_rate' => -1], 'default_rate'],
        ];
    }

    public function test_either_date_can_be_set_alone(): void
    {
        $this->actingAsAdmin();

        $this->postJson('/api/v1/projects', ['key' => 'AA', 'name' => 'A', 'due_on' => '2027-01-01'])->assertCreated();
        $this->postJson('/api/v1/projects', ['key' => 'BB', 'name' => 'B', 'starts_on' => '2027-01-01'])->assertCreated();
    }

    public function test_an_update_checks_one_date_against_the_stored_one(): void
    {
        $this->actingAsAdmin();
        $project = Project::factory()->create(['starts_on' => '2027-02-01', 'due_on' => '2027-03-01']);
        $url = "/api/v1/projects/{$project->id}";

        $this->patchJson($url, ['due_on' => '2027-01-01'])->assertJsonValidationErrorFor('due_on');
        $this->patchJson($url, ['starts_on' => '2027-04-01'])->assertJsonValidationErrorFor('due_on');
    }

    public function test_the_key_can_change_before_the_first_task(): void
    {
        $this->actingAsAdmin();
        $project = Project::factory()->create();

        $this->patchJson("/api/v1/projects/{$project->id}", ['key' => 'new'])
            ->assertOk()
            ->assertJsonPath('data.key', 'NEW');
    }

    public function test_with_tasks_the_key_is_locked_and_the_project_cannot_be_deleted(): void
    {
        $this->actingAsAdmin();
        $project = Project::factory()->withTasks()->create(['key' => 'WEB']);
        $url = "/api/v1/projects/{$project->id}";

        $this->patchJson($url, ['key' => 'NEW'])->assertJsonValidationErrorFor('key');
        // Sending the same key back, as an edit form does, is not a change.
        $this->patchJson($url, ['key' => 'web', 'name' => 'Renamed'])->assertOk();
        $this->deleteJson($url)->assertConflict();

        $this->assertDatabaseHas('projects', ['id' => $project->id, 'key' => 'WEB']);
    }
}
