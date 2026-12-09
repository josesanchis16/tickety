<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // The default keeps existing accounts valid when an installation upgrades.
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 20)->default('user')->after('remember_token');

            // Null means "use the workspace setting", so existing accounts keep working.
            $table->string('locale', 5)->nullable()->after('role');
            $table->string('timezone')->nullable()->after('locale');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'locale', 'timezone']);
        });
    }
};
