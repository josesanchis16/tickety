<?php

use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    Route::apiResource('projects.tasks', TaskController::class)
        ->only(['index', 'store'])
        ->whereNumber('project');
});
