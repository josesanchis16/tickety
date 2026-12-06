<?php

namespace App\Actions\Auth;

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class LoginUser
{
    public function handle(string $emai, string $password): User
    {
        if (! Auth::attempt([
            'email' => $emai,
            'password' => $password,
        ])) {
            throw ValidationException::withMessages(['email' => 'Email o contraseñas invalidos']);
        }

        request()->session()->regenerate();

        return Auth::user();
    }
}
