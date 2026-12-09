<?php

namespace Tests\Feature\Project;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProjectPermissionTest extends TestCase
{
    use RefreshDatabase;

    #[DataProvider('endpoints')]
    public function test_guests_are_rejected(string $method, string $path): void
    {
        $project = Project::factory()->create();

        $this->json($method, str_replace('{id}', (string) $project->id, $path))->assertUnauthorized();
    }

    #[DataProvider('endpoints')]
    public function test_regular_users_are_forbidden(string $method, string $path): void
    {
        $project = Project::factory()->create();

        $this->actingAs(User::factory()->create())
            ->json($method, str_replace('{id}', (string) $project->id, $path), ['key' => 'NEW', 'name' => 'New'])
            ->assertForbidden();

        $this->assertDatabaseCount('projects', 1);
        $this->assertSame($project->name, $project->fresh()->name);
    }

    /** @return array<string, array{string, string}> */
    public static function endpoints(): array
    {
        return [
            'list' => ['GET', '/api/v1/projects'],
            'show' => ['GET', '/api/v1/projects/{id}'],
            'create' => ['POST', '/api/v1/projects'],
            'update' => ['PATCH', '/api/v1/projects/{id}'],
            'delete' => ['DELETE', '/api/v1/projects/{id}'],
        ];
    }
}
