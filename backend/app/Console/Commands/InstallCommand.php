<?php

namespace App\Console\Commands;

use App\Actions\Workspace\InstallWorkspace;
use App\Models\Workspace;
use App\Providers\AppServiceProvider;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Http\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

#[Signature('tickety:install
    {--name= : Workspace name}
    {--locale= : Interface language (es, en)}
    {--timezone= : IANA time zone}
    {--week-starts-on= : 1 (Monday) to 7 (Sunday)}
    {--currency= : Three-letter ISO 4217 code}
    {--logo= : Path to an image inside the container}
    {--admin-name= : Administrator name}
    {--admin-email= : Administrator email}
    {--admin-password= : Administrator password, at least 12 characters}')]
#[Description('Create the workspace and the administrator account')]
class InstallCommand extends Command
{
    public function handle(InstallWorkspace $install): int
    {
        if (Workspace::query()->exists()) {
            $this->error('Tickety is already installed.');

            return self::FAILURE;
        }

        $workspace = [
            'name' => $this->value('name', 'Workspace name'),
            'locale' => $this->value('locale', 'Language (es, en)', 'es'),
            'timezone' => $this->value('timezone', 'Time zone', 'Europe/Madrid'),
            'week_starts_on' => $this->value('week-starts-on', 'First day of the week (1 = Monday, 7 = Sunday)', '1'),
            'currency' => strtoupper($this->value('currency', 'Currency', 'EUR')),
        ];

        // Optional
        $logo = $this->value('logo', 'Logo path (leave empty to skip)');

        $admin = [
            'name' => $this->value('admin-name', 'Administrator name'),
            'email' => mb_strtolower($this->value('admin-email', 'Administrator email')),
            'password' => $this->password(),
        ];
        $admin['password_confirmation'] = $this->option('admin-password')
            ?? ($this->input->isInteractive() ? (string) $this->secret('Confirm password') : '');

        try {
            Validator::make([...$workspace, 'logo' => $logo === '' ? null : $logo], [
                'name' => ['required', 'string', 'max:255'],
                'locale' => ['required', 'in:es,en'],
                'timezone' => ['required', 'timezone:all'],
                'week_starts_on' => ['required', 'integer', 'between:1,7'],
                'currency' => ['required', 'regex:/^[A-Z]{3}$/'],
            ])->validate();

            $install->handle($workspace, $admin, $this->logoFile($logo));
        } catch (ValidationException $e) {
            foreach ($e->validator->errors()->all() as $message) {
                $this->error($message);
            }

            return self::FAILURE;
        }

        $this->info('Tickety is installed. You can now sign in.');

        return self::SUCCESS;
    }

    private function value(string $option, string $question, string $default = ''): string
    {
        $value = $this->option($option)
            ?? ($this->input->isInteractive() ? $this->ask($question, $default ?: null) : null);

        return trim((string) ($value ?? $default));
    }

    private function password(): string
    {
        return $this->option('admin-password')
            ?? ($this->input->isInteractive() ? (string) $this->secret(sprintf('Administrator password (at least %d characters)', AppServiceProvider::PASSWORD_MIN_LENGTH)) : '');
    }

    /** @throws ValidationException */
    private function logoFile(string $path): ?File
    {
        if ($path === '') {
            return null;
        }

        if (! is_file($path)) {
            throw ValidationException::withMessages([
                'logo' => "Logo file not found: {$path}. The command runs inside the container, "
                    .'so the file must be under backend/ (mounted as /app) and the path relative to it.',
            ]);
        }

        $file = new File(realpath($path));
        Validator::make(['logo' => $file], ['logo' => ['image', 'max:2048']])->validate();

        return $file;
    }
}
