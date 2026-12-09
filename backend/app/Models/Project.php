<?php

namespace App\Models;

use App\Enums\ProjectStatus;
use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['key', 'name', 'description', 'color', 'starts_on', 'due_on', 'client', 'status', 'default_rate'])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory;

    /** Defaults live here so a new model has them without reloading it. */
    protected $attributes = [
        'color' => '#6366f1',
        'status' => ProjectStatus::Active->value,
        'task_counter' => 0,
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'starts_on' => 'date',
            'due_on' => 'date',
            'status' => ProjectStatus::class,
            'default_rate' => 'decimal:2',
            'task_counter' => 'integer',
        ];
    }
}
