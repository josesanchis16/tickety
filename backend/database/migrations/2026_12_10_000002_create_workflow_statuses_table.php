<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workflow_statuses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('name', 50);
            $table->char('color', 7);
            $table->string('category', 20);
            $table->unsignedSmallInteger('position');
            $table->timestamps();

            $table->index(['project_id', 'position']);
        });

        $this->addDefaultsToExistingProjects();
    }

    public function down(): void
    {
        Schema::dropIfExists('workflow_statuses');
    }

    /** Written out here, so the migration does not change when the application does. */
    private function addDefaultsToExistingProjects(): void
    {
        $names = DB::table('workspaces')->value('locale') === 'es'
            ? ['Backlog', 'Por hacer', 'En curso', 'En revisión', 'Hecho']
            : ['Backlog', 'To do', 'In progress', 'In review', 'Done'];
        $colors = ['#9a9db0', '#5b6074', '#c23b20', '#2f6db5', '#2f8f5b'];
        $categories = ['todo', 'todo', 'in_progress', 'in_progress', 'done'];

        foreach (DB::table('projects')->pluck('id') as $projectId) {
            DB::table('workflow_statuses')->insert(array_map(fn (int $position) => [
                'project_id' => $projectId,
                'name' => $names[$position],
                'color' => $colors[$position],
                'category' => $categories[$position],
                'position' => $position,
                'created_at' => now(),
                'updated_at' => now(),
            ], array_keys($names)));
        }
    }
};
