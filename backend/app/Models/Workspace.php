<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use RuntimeException;

#[Fillable(['name', 'logo_path', 'locale', 'timezone', 'week_starts_on', 'currency'])]
class Workspace extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    /**
     * The installation's only workspace. Use this instead of first() so that
     * supporting several workspaces later means changing one method.
     *
     * @throws RuntimeException When tickety:install has not run yet.
     */
    public static function current(): self
    {
        return static::query()->first()
            ?? throw new RuntimeException('Tickety is not installed. Run "php artisan tickety:install".');
    }

    protected function casts(): array
    {
        return [
            'week_starts_on' => 'integer',
        ];
    }
}
