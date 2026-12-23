<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('number');
            $table->string('title', 200);

            $table->foreignId('status_id')->constrained('workflow_statuses');
            $table->foreignId('reporter_id')->nullable()->constrained('users')->nullOnDelete();
            $table->decimal('position', 20, 10);

            $table->timestamps();

            $table->unique(['project_id', 'number']);
            $table->index(['project_id', 'status_id', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
