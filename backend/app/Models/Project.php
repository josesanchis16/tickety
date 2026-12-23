<?php

namespace App\Models;

use App\Enums\ProjectRole;
use App\Enums\ProjectStatus;
use App\Enums\ProjectVisibility;
use App\Enums\UserRole;
use Closure;
use Database\Factories\ProjectFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

#[Fillable(['key', 'name', 'description', 'color', 'starts_on', 'due_on', 'client', 'status', 'visibility', 'default_rate'])]
class Project extends Model
{
    /** @use HasFactory<ProjectFactory> */
    use HasFactory;

    /** Defaults live here so a new model has them without reloading it. */
    protected $attributes = [
        'color' => '#6366f1',
        'status' => ProjectStatus::Active->value,
        'visibility' => ProjectVisibility::Private->value,
        'task_counter' => 0,
    ];

    /** @return BelongsToMany<User, $this> */
    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_members')->withPivot('role')->withTimestamps();
    }

    /** @return HasMany<ProjectJoinRequest, $this> */
    public function joinRequests(): HasMany
    {
        return $this->hasMany(ProjectJoinRequest::class);
    }

    /** @return HasMany<WorkflowStatus, $this> */
    public function statuses(): HasMany
    {
        return $this->hasMany(WorkflowStatus::class)->orderBy('position')->orderBy('id');
    }

    /**
     * Runs a change to the statuses holding the project's row, so that changes happen
     * one at a time and the rules they check still hold when they write.
     *
     * @template T
     *
     * @param  Closure(): T  $change
     * @return T
     */
    public function changeWorkflow(Closure $change): mixed
    {
        return DB::transaction(function () use ($change) {
            static::query()->whereKey($this->id)->lockForUpdate()->first();

            return $change();
        });
    }

    /**
     * @return HasMany<Task, $this>
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /** Eager load "members" filtered to this user to avoid one query per project in lists. */
    public function roleOf(User $user): ?ProjectRole
    {
        $member = $this->relationLoaded('members')
            ? $this->members->find($user->id)
            : $this->members()->find($user->id);

        return $member ? ProjectRole::from($member->pivot->role) : null;
    }

    /** The list counterpart of ProjectPolicy::view: change both together. */
    #[Scope]
    protected function visibleTo(Builder $query, User $user): void
    {
        if ($user->role === UserRole::Admin) {
            return;
        }

        $query->where(fn (Builder $query) => $query
            ->where('visibility', ProjectVisibility::Internal)
            ->orWhereHas('members', fn (Builder $members) => $members->whereKey($user->id)));
    }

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
            'visibility' => ProjectVisibility::class,
            'default_rate' => 'decimal:2',
            'task_counter' => 'integer',
        ];
    }
}
