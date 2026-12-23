<?php

use App\Http\Controllers\ProjectArchiveController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\ProjectJoinRequestController;
use App\Http\Controllers\ProjectMemberController;
use App\Http\Controllers\WorkflowStatusController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    // A non-numeric id would reach PostgreSQL and fail with a 500 instead of a 404.
    Route::apiResource('projects', ProjectController::class)->whereNumber('project');

    Route::post('projects/{project}/archive', [ProjectArchiveController::class, 'store'])
        ->whereNumber('project')
        ->name('projects.archive');
    Route::delete('projects/{project}/archive', [ProjectArchiveController::class, 'destroy'])
        ->whereNumber('project')
        ->name('projects.unarchive');

    Route::put('projects/{project}/statuses/order', [WorkflowStatusController::class, 'reorder'])
        ->whereNumber('project')
        ->name('projects.statuses.reorder');
    Route::apiResource('projects.statuses', WorkflowStatusController::class)
        ->except('show')
        ->scoped()
        ->whereNumber(['project', 'status']);

    // scoped(): {member} is looked up among the project's members, so anyone else is a 404.
    Route::apiResource('projects.members', ProjectMemberController::class)
        ->except('show')
        ->scoped()
        ->whereNumber(['project', 'member']);

    Route::apiResource('projects.join-requests', ProjectJoinRequestController::class)
        ->only(['index', 'store', 'destroy'])
        ->parameters(['join-requests' => 'joinRequest'])
        ->scoped()
        ->whereNumber(['project', 'joinRequest']);
    Route::post('projects/{project}/join-requests/{joinRequest}/approve', [ProjectJoinRequestController::class, 'approve'])
        ->scopeBindings()
        ->whereNumber(['project', 'joinRequest'])
        ->name('projects.join-requests.approve');
});
