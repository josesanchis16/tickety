<?php

namespace App\Actions\Workspace;

use App\Actions\Fortify\CreateNewUser;
use App\Enums\UserRole;
use App\Models\Workspace;
use Illuminate\Http\File;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class InstallWorkspace
{
    public function __construct(private CreateNewUser $createNewUser) {}

    /**
     * Create the workspace and its first administrator, or neither.
     *
     * @param  array<string, mixed>  $workspace  Already validated settings.
     * @param  array<string, string>  $admin  Validated by CreateNewUser.
     *
     * @throws ValidationException
     */
    public function handle(array $workspace, array $admin, ?File $logo = null): Workspace
    {
        $logoPath = $logo ? Storage::putFile('workspace', $logo) : null;

        if ($logoPath === false) {
            throw new RuntimeException('The logo could not be stored.');
        }

        try {
            return DB::transaction(function () use ($workspace, $admin, $logoPath) {
                $this->createNewUser->create($admin)->forceFill([
                    'role' => UserRole::Admin,
                    'email_verified_at' => now(),
                ])->save();

                return Workspace::create([...$workspace, 'logo_path' => $logoPath]);
            });
        } catch (Throwable $e) {
            // The file system is outside the transaction, so undo it by hand.
            if ($logoPath) {
                Storage::delete($logoPath);
            }

            throw $e;
        }
    }
}
