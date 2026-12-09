<?php

namespace Tests\Feature\Workspace;

use App\Models\Workspace;
use Illuminate\Foundation\Testing\RefreshDatabase;
use RuntimeException;
use Tests\TestCase;

class CurrentWorkspaceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_returns_the_installed_workspace(): void
    {
        $workspace = Workspace::create([
            'name' => 'Acme',
            'locale' => 'es',
            'timezone' => 'Europe/Madrid',
            'week_starts_on' => 1,
            'currency' => 'EUR',
        ]);

        $this->assertTrue(Workspace::current()->is($workspace));
    }

    public function test_it_explains_how_to_install_when_there_is_no_workspace(): void
    {
        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('tickety:install');

        Workspace::current();
    }
}
