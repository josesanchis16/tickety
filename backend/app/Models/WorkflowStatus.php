<?php

namespace App\Models;

use App\Enums\StatusCategory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'color', 'category', 'position'])]
class WorkflowStatus extends Model
{
    /** Whether no other status of the project covers its category. */
    public function isLastOfItsCategory(): bool
    {
        return ! static::query()
            ->where('project_id', $this->project_id)
            ->where('category', $this->category)
            ->whereKeyNot($this->id)
            ->exists();
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category' => StatusCategory::class,
            'position' => 'integer',
        ];
    }
}
