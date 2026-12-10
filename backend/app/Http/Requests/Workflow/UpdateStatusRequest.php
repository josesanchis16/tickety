<?php

namespace App\Http\Requests\Workflow;

/** Partial update: the rules of creating, for the fields that are sent. */
class UpdateStatusRequest extends StoreStatusRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return array_map(fn (array $rules) => ['sometimes', ...$rules], parent::rules());
    }
}
