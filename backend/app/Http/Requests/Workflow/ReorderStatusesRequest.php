<?php

namespace App\Http\Requests\Workflow;

class ReorderStatusesRequest extends StoreStatusRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'list'],
            'ids.*' => ['integer', 'distinct'],
        ];
    }
}
