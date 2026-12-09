<?php

namespace App\Http\Requests\ProjectMember;

class StoreProjectMemberRequest extends UpdateProjectMemberRequest
{
    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email', 'max:255'],
            ...parent::rules(),
        ];
    }
}
