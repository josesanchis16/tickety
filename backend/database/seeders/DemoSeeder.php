<?php

namespace Database\Seeders;

use App\Actions\Fortify\CreateNewUser;
use App\Actions\Project\CreateProject;
use App\Actions\ProjectMember\AddProjectMember;
use App\Actions\Workspace\InstallWorkspace;
use App\Enums\ProjectRole;
use App\Enums\ProjectVisibility;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DemoSeeder extends Seeder
{
    public const ADMIN_EMAIL = 'admin@tickety.test';

    public const USER_EMAIL = 'user@tickety.test';

    /** Public on purpose, which is why this seeder refuses to run in production. */
    public const PASSWORD = 'tickety-demo-password';

    public function run(InstallWorkspace $install, CreateNewUser $createNewUser, CreateProject $createProject, AddProjectMember $addMember): void
    {
        if (! app()->environment('local', 'testing')) {
            throw new RuntimeException('Demo data has a public password: it only runs in local or testing.');
        }

        // Never mix demo accounts into an installation that is already set up.
        if (Workspace::query()->exists()) {
            // "make dev" must show the credentials on every run, not only the first.
            User::query()->where('email', self::ADMIN_EMAIL)->exists()
                ? $this->showAccounts()
                : $this->command?->info('A workspace already exists: demo data skipped.');

            return;
        }

        DB::transaction(function () use ($install, $createNewUser, $createProject, $addMember) {
            $install->handle([
                'name' => 'Tickety Demo',
                'locale' => 'es',
                'timezone' => 'Europe/Madrid',
                'week_starts_on' => 1,
                'currency' => 'EUR',
            ], $this->account('Demo Admin', self::ADMIN_EMAIL));

            $createNewUser->create($this->account('Demo User', self::USER_EMAIL))
                ->forceFill(['locale' => 'en', 'email_verified_at' => now()])
                ->save();

            $web = $createProject->handle([
                'key' => 'WEB',
                'name' => 'Web corporativa',
                'description' => 'Rediseño de la web de la empresa.',
                'client' => 'Acme',
                'default_rate' => 45,
            ]);
            $createProject->handle([
                'key' => 'APP',
                'name' => 'Mobile app',
                'color' => '#f59e0b',
                'visibility' => ProjectVisibility::Internal,
            ]);
            $addMember->handle($web, self::USER_EMAIL, ProjectRole::Manager->value);
        });

        $this->showAccounts();
    }

    private function showAccounts(): void
    {
        $this->command?->info(sprintf(
            'Demo accounts: %s (admin) and %s, password "%s".',
            self::ADMIN_EMAIL,
            self::USER_EMAIL,
            self::PASSWORD,
        ));
    }

    /** @return array<string, string> */
    private function account(string $name, string $email): array
    {
        return [
            'name' => $name,
            'email' => $email,
            'password' => self::PASSWORD,
            'password_confirmation' => self::PASSWORD,
        ];
    }
}
