<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Workspace;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;

class DemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_the_workspace_and_one_account_per_role(): void
    {
        $this->seed();

        $this->assertDatabaseCount('workspaces', 1);
        $this->assertSame(UserRole::Admin, User::firstWhere('email', DemoSeeder::ADMIN_EMAIL)->role);

        $user = User::firstWhere('email', DemoSeeder::USER_EMAIL);
        $this->assertSame(UserRole::User, $user->role);
        $this->assertSame('en', $user->locale);
        $this->assertDatabaseCount('projects', 2);
        $this->assertDatabaseHas('project_members', ['user_id' => $user->id, 'role' => 'manager']);
    }

    #[DataProvider('demoEmails')]
    public function test_demo_accounts_can_sign_in(string $email): void
    {
        $this->seed();

        $this->postJson('/api/auth/login', ['email' => $email, 'password' => DemoSeeder::PASSWORD])
            ->assertOk();

        $this->assertAuthenticated();
    }

    /** @return array<string, array{string}> */
    public static function demoEmails(): array
    {
        return [
            'admin' => [DemoSeeder::ADMIN_EMAIL],
            'user' => [DemoSeeder::USER_EMAIL],
        ];
    }

    public function test_running_it_twice_does_not_duplicate_anything(): void
    {
        $this->seed();
        // The credentials are shown again, and nothing new is created.
        $this->artisan('db:seed')->expectsOutputToContain(DemoSeeder::PASSWORD)->assertSuccessful();

        $this->assertDatabaseCount('workspaces', 1);
        $this->assertDatabaseCount('users', 2);
        $this->assertDatabaseCount('projects', 2);
    }

    public function test_it_leaves_an_existing_installation_untouched(): void
    {
        Workspace::create([
            'name' => 'Acme',
            'locale' => 'es',
            'timezone' => 'Europe/Madrid',
            'week_starts_on' => 1,
            'currency' => 'EUR',
        ]);

        $this->seed();

        $this->assertSame('Acme', Workspace::sole()->name);
        $this->assertDatabaseCount('users', 0);
    }

    public function test_it_refuses_to_run_in_production(): void
    {
        $this->app['env'] = 'production';

        try {
            $this->app->call([$this->app->make(DemoSeeder::class), 'run']);
            $this->fail('The demo seeder ran in production.');
        } catch (RuntimeException) {
            $this->assertDatabaseCount('workspaces', 0);
            $this->assertDatabaseCount('users', 0);
        }
    }
}
