<?php

namespace Tests\Feature\Workspace;

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Testing\File;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class InstallCommandTest extends TestCase
{
    use RefreshDatabase;

    private const PASSWORD = 'correct-horse-battery';

    /** @param array<string, string> $overrides */
    private function install(array $overrides = [])
    {
        return $this->artisan('tickety:install', [
            '--name' => 'Acme',
            '--admin-name' => 'Ada',
            '--admin-email' => 'Ada@Example.com',
            '--admin-password' => self::PASSWORD,
            '--no-interaction' => true,
            ...$overrides,
        ]);
    }

    // A real 1x1 PNG: fake()->image() needs the GD extension, which the app does not.
    private function fakeLogo(): File
    {
        return UploadedFile::fake()->createWithContent('logo.png', base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
        ));
    }

    public function test_it_creates_the_workspace_and_the_administrator(): void
    {
        $this->install()->assertSuccessful();

        $this->assertDatabaseHas('workspaces', [
            'name' => 'Acme',
            'logo_path' => null,
            'locale' => 'es',
            'timezone' => 'Europe/Madrid',
            'week_starts_on' => 1,
            'currency' => 'EUR',
        ]);

        $admin = User::sole();
        $this->assertSame('ada@example.com', $admin->email);
        $this->assertSame(UserRole::Admin, $admin->role);
        $this->assertNotNull($admin->email_verified_at);
        // Null means the account follows the workspace language and time zone.
        $this->assertNull($admin->locale);
        $this->assertNull($admin->timezone);
    }

    public function test_it_asks_for_the_values_when_interactive(): void
    {
        $this->artisan('tickety:install')
            ->expectsQuestion('Workspace name', 'Acme')
            ->expectsQuestion('Language (es, en)', 'en')
            ->expectsQuestion('Time zone', 'America/Bogota')
            ->expectsQuestion('First day of the week (1 = Monday, 7 = Sunday)', '7')
            ->expectsQuestion('Currency', 'usd')
            ->expectsQuestion('Logo path (leave empty to skip)', '')
            ->expectsQuestion('Administrator name', 'Ada')
            ->expectsQuestion('Administrator email', 'ada@example.com')
            ->expectsQuestion('Administrator password (at least 12 characters)', self::PASSWORD)
            ->expectsQuestion('Confirm password', self::PASSWORD)
            ->assertSuccessful();

        $this->assertDatabaseHas('workspaces', ['locale' => 'en', 'week_starts_on' => 7, 'currency' => 'USD']);
    }

    public function test_it_stores_the_logo(): void
    {
        Storage::fake();
        $logo = $this->fakeLogo();

        $this->install(['--logo' => $logo->getPathname()])->assertSuccessful();

        Storage::assertExists(Workspace::sole()->logo_path);
    }

    public function test_it_accepts_a_logo_path_relative_to_the_working_directory(): void
    {
        Storage::fake();
        $directory = sys_get_temp_dir().'/'.uniqid('tickety-logo-');
        mkdir($directory);
        $logo = $this->fakeLogo();
        copy($logo->getPathname(), $directory.'/logo.png');
        $previous = getcwd();
        chdir($directory);

        try {
            $this->install(['--logo' => 'logo.png'])->assertSuccessful();
        } finally {
            chdir($previous);
            unlink($directory.'/logo.png');
            rmdir($directory);
        }

        Storage::assertExists(Workspace::sole()->logo_path);
    }

    public function test_it_refuses_to_install_twice(): void
    {
        $this->install()->assertSuccessful();

        $this->install(['--name' => 'Other', '--admin-email' => 'other@example.com'])->assertFailed();

        $this->assertSame('Acme', Workspace::sole()->name);
        $this->assertDatabaseCount('users', 1);
    }

    public function test_it_installs_over_existing_accounts_without_promoting_them(): void
    {
        $existing = User::factory()->create();

        $this->install()->assertSuccessful();

        $this->assertSame(UserRole::User, $existing->fresh()->role);
    }

    public function test_a_failed_administrator_leaves_nothing_behind(): void
    {
        Storage::fake();
        User::factory()->create(['email' => 'ada@example.com']);
        $logo = $this->fakeLogo();

        $this->install(['--logo' => $logo->getPathname()])->assertFailed();

        $this->assertDatabaseCount('workspaces', 0);
        $this->assertDatabaseCount('users', 1);
        $this->assertSame([], Storage::allFiles());
    }

    #[DataProvider('invalidOptions')]
    public function test_it_rejects_invalid_values(string $option, string $value): void
    {
        $this->install([$option => $value])->assertFailed();

        $this->assertDatabaseCount('workspaces', 0);
        $this->assertDatabaseCount('users', 0);
    }

    /** @return array<string, array{string, string}> */
    public static function invalidOptions(): array
    {
        return [
            'empty name' => ['--name', ''],
            'locale' => ['--locale', 'fr'],
            'timezone' => ['--timezone', 'Mars/Olympus'],
            'week day' => ['--week-starts-on', '8'],
            'currency' => ['--currency', 'EURO'],
            'missing logo' => ['--logo', '/nope.png'],
            'email' => ['--admin-email', 'not-an-email'],
            'short password' => ['--admin-password', 'short'],
        ];
    }

    public function test_the_administrator_can_sign_in(): void
    {
        $this->install()->assertSuccessful();

        $this->postJson('/api/auth/login', ['email' => 'ada@example.com', 'password' => self::PASSWORD])
            ->assertOk();

        $this->assertAuthenticatedAs(User::sole());
    }
}
