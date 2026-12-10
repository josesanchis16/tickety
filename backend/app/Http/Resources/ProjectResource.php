<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'key' => $this->key,
            'name' => $this->name,
            'description' => $this->description,
            'color' => $this->color,
            'starts_on' => $this->starts_on?->toDateString(),
            'due_on' => $this->due_on?->toDateString(),
            'client' => $this->client,
            'status' => $this->status,
            'visibility' => $this->visibility,
            // Rates are for admins and managers only.
            'default_rate' => $this->when($request->user()->can('manage', $this->resource), fn () => $this->default_rate),
            // So the screens can hide what the API would refuse.
            'can' => [
                'update' => $request->user()->can('update', $this->resource),
                'delete' => $request->user()->can('delete', $this->resource),
                'join' => $request->user()->can('join', $this->resource),
                'archive' => $request->user()->can('manage', $this->resource),
            ],
            // Only when showing one project.
            'join_requested' => $this->whenHas('join_requested'),
        ];
    }
}
