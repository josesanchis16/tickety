<?php

namespace Database\Factories;

use App\Models\Project;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'key' => fake()->unique()->regexify('[A-Z]{6}'),
            'name' => fake()->words(3, true),
        ];
    }

    /** A project that has already numbered a task. */
    public function withTasks(): static
    {
        return $this->state(fn (array $attributes) => ['task_counter' => 1]);
    }
}
