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
    ];

    /** Expected status per caller, in the order of ENDPOINTS. */
    private const MATRIX = [
        'admin' => [200, 200, 201, 200, 204, 201, 200, 204],
        'manager' => [200, 200, 403, 200, 403, 201, 200, 204],
        'member' => [200, 200, 403, 403, 403, 403, 403, 403],
        'viewer' => [200, 200, 403, 403, 403, 403, 403, 403],
        'outsider, internal' => [200, 200, 403, 403, 403, 403, 403, 403],
        'outsider, private' => [404, 404, 403, 404, 404, 404, 404, 404],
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

        [$method, $path] = self::ENDPOINTS[$endpoint];

        $this->actingAs($user)
            ->json($method, strtr($path, ['{project}' => $project->id, '{member}' => $member->id]), [
                'key' => 'NEW',
                'name' => 'New',
                'email' => User::factory()->create()->email,
                'role' => 'viewer',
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

        $this->json($method, strtr($path, ['{project}' => $project->id, '{member}' => 1]))->assertUnauthorized();
    }

    /** @return array<string, array{string, string}> */
    public static function endpoints(): array
    {
        return [...self::ENDPOINTS, 'list' => ['GET', '/api/v1/projects']];
    }
}
