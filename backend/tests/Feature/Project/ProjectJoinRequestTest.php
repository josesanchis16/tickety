<?php

namespace Tests\Feature\Project;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProjectJoinRequestTest extends TestCase
{
    use RefreshDatabase;

    private Project $project;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->project = Project::factory()->create(['visibility' => 'internal']);
        $this->user = User::factory()->create();
    }

    private function url(string $path = ''): string
    {
        return "/api/v1/projects/{$this->project->id}$path";
    }

    private function ask(): int
    {
        return $this->project->joinRequests()->create(['user_id' => $this->user->id])->id;
    }

    public function test_someone_asks_once_and_sees_that_it_is_pending(): void
    {
        $this->actingAs($this->user->fresh());

        $this->getJson($this->url())->assertJsonPath('data.can.join', true)->assertJsonPath('data.join_requested', false);
        $this->postJson($this->url('/join-requests'))->assertCreated();
        $this->postJson($this->url('/join-requests'))->assertConflict();
        $this->getJson($this->url())->assertJsonPath('data.join_requested', true);

        $this->assertDatabaseCount('project_join_requests', 1);
    }

    public function test_approving_makes_them_a_member(): void
    {
        $id = $this->ask();
        $this->actingAs(User::factory()->admin()->create());

        $this->getJson($this->url('/join-requests'))->assertJsonPath('data.0.email', $this->user->email);
        $this->postJson($this->url("/join-requests/$id/approve"))->assertNoContent();

        $this->assertDatabaseHas('project_members', ['user_id' => $this->user->id, 'role' => 'member']);
        $this->assertDatabaseCount('project_join_requests', 0);
    }

    public function test_after_a_rejection_they_can_ask_again(): void
    {
        $id = $this->ask();

        $this->actingAs(User::factory()->admin()->create())
            ->deleteJson($this->url("/join-requests/$id"))
            ->assertNoContent();
        $this->actingAs($this->user->fresh())->postJson($this->url('/join-requests'))->assertCreated();

        $this->assertDatabaseCount('project_members', 0);
    }

    public function test_adding_them_by_hand_clears_the_request(): void
    {
        $this->ask();

        $this->actingAs(User::factory()->admin()->create())
            ->postJson($this->url('/members'), ['email' => $this->user->email, 'role' => 'viewer'])
            ->assertCreated();

        $this->assertDatabaseCount('project_join_requests', 0);
    }

    public function test_a_request_of_another_project_is_not_found(): void
    {
        $id = $this->ask();
        $other = Project::factory()->create();

        $this->actingAs(User::factory()->admin()->create())
            ->postJson("/api/v1/projects/{$other->id}/join-requests/$id/approve")
            ->assertNotFound();

        $this->assertDatabaseCount('project_members', 0);
    }
}
