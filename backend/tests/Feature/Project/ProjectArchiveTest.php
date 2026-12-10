<?php

namespace Tests\Feature\Project;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectArchiveTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsAdmin(): void
    {
        $this->actingAs(User::factory()->admin()->create());
    }

    public function test_it_is_archived_and_restored_as_active(): void
    {
        $this->actingAsAdmin();
        $url = '/api/v1/projects/'.Project::factory()->create(['status' => 'paused'])->id.'/archive';

        $this->postJson($url)->assertOk()->assertJsonPath('data.status', 'archived');
        $this->deleteJson($url)->assertOk()->assertJsonPath('data.status', 'active');
    }

    public function test_restoring_a_project_that_is_not_archived_keeps_its_status(): void
    {
        $this->actingAsAdmin();
        $project = Project::factory()->create(['status' => 'paused']);

        $this->deleteJson("/api/v1/projects/{$project->id}/archive")->assertJsonPath('data.status', 'paused');
    }

    public function test_an_archived_project_is_read_only_even_for_admins(): void
    {
        $this->actingAsAdmin();
        $project = Project::factory()->create(['status' => 'archived', 'default_rate' => 10]);
        $member = User::factory()->create();
        $project->members()->attach($member, ['role' => 'member']);
        $url = "/api/v1/projects/{$project->id}";

        $this->patchJson($url, ['name' => 'Renamed'])->assertForbidden();
        $this->postJson("$url/members", ['email' => User::factory()->create()->email, 'role' => 'member'])->assertForbidden();
        $this->patchJson("$url/members/{$member->id}", ['role' => 'viewer'])->assertForbidden();
        $this->deleteJson("$url/members/{$member->id}")->assertForbidden();

        // Still readable, with what a manager is allowed to see.
        $this->getJson($url)
            ->assertJsonPath('data.can.update', false)
            ->assertJsonPath('data.can.archive', true)
            ->assertJsonPath('data.default_rate', '10.00');
        $this->getJson("$url/members")->assertJsonPath('data.0.email', $member->email);
    }

    public function test_nobody_can_ask_to_join_an_archived_project(): void
    {
        $project = Project::factory()->create(['status' => 'archived', 'visibility' => 'internal']);

        $this->actingAs(User::factory()->create())
            ->postJson("/api/v1/projects/{$project->id}/join-requests")
            ->assertForbidden();
    }

    public function test_the_list_separates_archived_projects(): void
    {
        $this->actingAsAdmin();
        Project::factory()->create(['name' => 'Live']);
        Project::factory()->create(['name' => 'Old', 'status' => 'archived']);

        $this->getJson('/api/v1/projects')->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.name', 'Live');
        $this->getJson('/api/v1/projects?archived=1')->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.name', 'Old');
    }

    public function test_the_status_cannot_be_set_to_archived_by_editing(): void
    {
        $this->actingAsAdmin();
        $project = Project::factory()->create();

        $this->patchJson("/api/v1/projects/{$project->id}", ['status' => 'archived'])
            ->assertJsonValidationErrorFor('status');
    }
}
