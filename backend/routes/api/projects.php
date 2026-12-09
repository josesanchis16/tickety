<?php

use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectMemberController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    // A non-numeric id would reach PostgreSQL and fail with a 500 instead of a 404.
    Route::apiResource('projects', ProjectController::class)->whereNumber('project');

    // scoped(): {member} is looked up among the project's members, so anyone else is a 404.
    Route::apiResource('projects.members', ProjectMemberController::class)
        ->except('show')
        ->scoped()
        ->whereNumber(['project', 'member']);
});
