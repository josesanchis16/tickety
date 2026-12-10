<?php

namespace Tests\Feature\Project;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectMemberTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_member_is_added_changed_and_removed(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $project = Project::factory()->create();
        $user = User::factory()->create(['email' => 'ada@example.com']);
        $url = "/api/v1/projects/{$project->id}/members";

        $this->postJson($url, ['email' => 'Ada@Example.com', 'role' => 'member'])
            ->assertCreated()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.role', 'member');
        $this->patchJson("$url/{$user->id}", ['role' => 'manager'])
            ->assertOk()
            ->assertJsonPath('data.role', 'manager');
        $this->getJson($url)->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.email', 'ada@example.com');
        $this->deleteJson("$url/{$user->id}")->assertNoContent();

        $this->assertDatabaseCount('project_members', 0);
    }

    public function test_it_rejects_unknown_and_repeated_members_and_unknown_roles(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $project = Project::factory()->create();
        $user = User::factory()->create();
        $url = "/api/v1/projects/{$project->id}/members";

        $this->postJson($url, ['email' => 'nobody@example.com', 'role' => 'member'])->assertJsonValidationErrorFor('email');
        $this->postJson($url, ['email' => $user->email, 'role' => 'owner'])->assertJsonValidationErrorFor('role');
        $this->postJson($url, ['email' => $user->email, 'role' => 'member'])->assertCreated();
        $this->postJson($url, ['email' => $user->email, 'role' => 'viewer'])->assertJsonValidationErrorFor('email');

        $this->assertDatabaseCount('project_members', 1);
    }

    public function test_someone_who_is_not_a_member_cannot_be_changed_or_removed(): void
    {
        $this->actingAs(User::factory()->admin()->create());
        $url = '/api/v1/projects/'.Project::factory()->create()->id.'/members/'.User::factory()->create()->id;

        $this->patchJson($url, ['role' => 'viewer'])->assertNotFound();
        $this->deleteJson($url)->assertNotFound();
    }

    public function test_the_list_shows_internal_projects_and_the_callers_own(): void
    {
        $user = User::factory()->create();
        Project::factory()->create(['name' => 'A internal', 'visibility' => 'internal', 'default_rate' => 10]);
        Project::factory()->create(['name' => 'B managed', 'default_rate' => 20])
            ->members()->attach($user, ['role' => 'manager']);
        Project::factory()->create(['name' => 'C hidden'])
            ->members()->attach(User::factory()->create(), ['role' => 'manager']);

        $this->actingAs($user)->getJson('/api/v1/projects')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('data.0.name', 'A internal')
            ->assertJsonMissingPath('data.0.default_rate')
            ->assertJsonPath('data.1.default_rate', '20.00');
    }

    public function test_the_answers_say_what_the_caller_can_do(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create();
        $project->members()->attach($user, ['role' => 'manager']);
        $this->actingAs($user->fresh());

        $this->getJson('/api/auth/me')->assertJsonPath('data.role', 'user');
        $this->getJson("/api/v1/projects/{$project->id}")
            ->assertJsonPath('data.can', ['update' => true, 'delete' => false, 'join' => false, 'archive' => true]);
    }

    public function test_only_managers_see_emails(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create();
        $project->members()->attach($user, ['role' => 'member']);

        $this->actingAs($user)->getJson("/api/v1/projects/{$project->id}/members")
            ->assertOk()
            ->assertJsonMissingPath('data.0.email');
    }

    public function test_a_hidden_project_looks_exactly_like_a_missing_one(): void
    {
        config(['app.debug' => false]);
        $hidden = Project::factory()->create();
        $this->actingAs(User::factory()->create());

        $this->assertSame(
            $this->getJson('/api/v1/projects/999999')->assertNotFound()->getContent(),
            $this->getJson("/api/v1/projects/{$hidden->id}")->assertNotFound()->getContent(),
        );
    }
}
