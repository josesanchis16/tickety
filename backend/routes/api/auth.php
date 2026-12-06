<?php

use Illuminate\Database\Eloquent\Attributes\UseResource;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->as('auth.')->group(function () {

    Route::middleware(['auth:sanctum'])->group(function () {
        Route::get("/me", function(Request $request) {
            return new UseResource($request->user());
        });
    });
});
