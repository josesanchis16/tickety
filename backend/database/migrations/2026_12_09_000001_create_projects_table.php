<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            // Always stored in uppercase, so this index is case-insensitive in practice.
            $table->string('key', 6)->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->char('color', 7);
            $table->date('starts_on')->nullable();
            $table->date('due_on')->nullable();
            $table->string('client')->nullable();
            $table->string('status', 20);
            $table->decimal('default_rate', 10, 2)->nullable();

            // Last task number handed out. Numbers are never reused, so it only grows.
            $table->unsignedInteger('task_counter')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('projects');
    }
};
