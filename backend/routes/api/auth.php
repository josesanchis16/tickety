<?php

use App\Http\Controllers\Auth\AuthController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->as('auth.')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->name('login');

    // Route::middleware(['auth:sanctum', 'ability:otp'])->group(function () {
    //     Route::post('otp/verify', [OtpController::class, 'verify'])->name('otp.verify');
    // });
});
