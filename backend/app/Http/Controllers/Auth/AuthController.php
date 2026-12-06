<?php

namespace App\Http\Controllers\Auth;

use App\Actions\Auth\LoginUser;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;

class AuthController extends Controller
{
    public function login(LoginRequest $request, LoginUser $loginUserAction)
    {
        $user = $loginUserAction->handle($request->email, $request->password);

        return new UserResource($user);
    }
}
