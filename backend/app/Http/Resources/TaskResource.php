<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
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
            'project_id' => $this->project_id,
            'number' => $this->number,
            'title' => $this->title,
            'status_id' => $this->status_id,
            'status' => WorkflowStatusResource::make($this->whenLoaded('status')),
            'reporter_id' => $this->reporter_id,
            'position' => $this->position,
        ];
    }
}
