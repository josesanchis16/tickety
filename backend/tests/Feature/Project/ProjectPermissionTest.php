<?php

namespace Tests\Feature\Project;

use App\Enums\ProjectRole;
use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** The permission matrix: every endpoint against every kind of caller (TKY-SEC-01). */
class ProjectPermissionTest extends TestCase
{
    use RefreshDatabase;

    private const ENDPOINTS = [
        'list members' => ['GET', '/api/v1/projects/{project}/members'],
        'show' => ['GET', '/api/v1/projects/{project}'],
        'create' => ['POST', '/api/v1/projects'],
        'update' => ['PATCH', '/api/v1/projects/{project}'],
        'delete' => ['DELETE', '/api/v1/projects/{project}'],
        'add member' => ['POST', '/api/v1/projects/{project}/members'],
        'change member' => ['PATCH', '/api/v1/projects/{project}/members/{member}'],
        'remove member' => ['DELETE', '/api/v1/projects/{project}/members/{member}'],
        'archive' => ['POST', '/api/v1/projects/{project}/archive'],
        'unarchive' => ['DELETE', '/api/v1/projects/{project}/archive'],
        'ask to join' => ['POST', '/api/v1/projects/{project}/join-requests'],
        'list requests' => ['GET', '/api/v1/projects/{project}/join-requests'],
        'approve request' => ['POST', '/api/v1/projects/{project}/join-requests/{request}/approve'],
        'reject request' => ['DELETE', '/api/v1/projects/{project}/join-requests/{request}'],
        'list statuses' => ['GET', '/api/v1/projects/{project}/statuses'],
        'add status' => ['POST', '/api/v1/projects/{project}/statuses'],
        'edit status' => ['PATCH', '/api/v1/projects/{project}/statuses/{status}'],
        'delete status' => ['DELETE', '/api/v1/projects/{project}/statuses/{status}'],
        'order statuses' => ['PUT', '/api/v1/projects/{project}/statuses/order'],
        'create task' => ['POST', '/api/v1/projects/{project}/tasks'],
        'list tasks' => ['GET', '/api/v1/projects/{project}/tasks'],
    ];

    /** Expected status per caller, in the order of ENDPOINTS. */
    private const MATRIX = [
        'admin' => [200, 200, 201, 200, 204, 201, 200, 204, 200, 200, 403, 200, 204, 204, 200, 201, 200, 204, 204, 201, 200],
        'manager' => [200, 200, 403, 200, 403, 201, 200, 204, 200, 200, 403, 200, 204, 204, 200, 201, 200, 204, 204, 201, 200],
        'member' => [200, 200, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 200, 403, 403, 403, 403, 201, 200],
        'viewer' => [200, 200, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 403, 200, 403, 403, 403, 403, 403, 200],
        'outsider, internal' => [200, 200, 403, 403, 403, 403, 403, 403, 403, 403, 201, 403, 403, 403, 200, 403, 403, 403, 403, 403, 200],
        'outsider, private' => [404, 404, 403, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404, 404],
    ];

    #[DataProvider('cells')]
    public function test_the_permission_matrix(string $caller, string $endpoint, int $status): void
    {
        $project = Project::factory()->create(['visibility' => $caller === 'outsider, internal' ? 'internal' : 'private']);
        $member = User::factory()->create();
        $project->members()->attach($member, ['role' => 'member']);

        $user = $caller === 'admin' ? User::factory()->admin()->create() : User::factory()->create();
        if ($role = ProjectRole::tryFrom($caller)) {
            $project->members()->attach($user, ['role' => $role]);
        }

        $joinRequest = $project->joinRequests()->create(['user_id' => User::factory()->create()->id]);
        // Two of the same category, so one of them may be deleted.
        $statuses = collect([0, 1])->map(fn (int $position) => $project->statuses()->create(
            ['name' => "Status $position", 'color' => '#000000', 'category' => 'todo', 'position' => $position],
        ));
        [$method, $path] = self::ENDPOINTS[$endpoint];

        $this->actingAs($user)
            ->json($method, strtr($path, ['{project}' => $project->id, '{member}' => $member->id, '{request}' => $joinRequest->id, '{status}' => $statuses[0]->id]), [
                'key' => 'NEW',
                'name' => 'New',
                'title' => 'New',
                'email' => User::factory()->create()->email,
                'role' => 'viewer',
                'color' => '#123456',
                'category' => 'todo',
                'ids' => $statuses->pluck('id')->reverse()->values()->all(),
            ])
            ->assertStatus($status);
    }

    /** @return iterable<string, array{string, string, int}> */
    public static function cells(): iterable
    {
        foreach (self::MATRIX as $caller => $statuses) {
            foreach (array_keys(self::ENDPOINTS) as $i => $endpoint) {
                yield "$caller: $endpoint" => [$caller, $endpoint, $statuses[$i]];
            }
        }
    }

    #[DataProvider('endpoints')]
    public function test_guests_are_rejected(string $method, string $path): void
    {
        $project = Project::factory()->create();

        $this->json($method, strtr($path, ['{project}' => $project->id, '{member}' => 1, '{request}' => 1, '{status}' => 1]))->assertUnauthorized();
    }

    /** @return array<string, array{string, string}> */
    public static function endpoints(): array
    {
        return [...self::ENDPOINTS, 'list' => ['GET', '/api/v1/projects']];
    }
}
