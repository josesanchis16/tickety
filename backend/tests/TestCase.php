<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    /**
     * Abort before RefreshDatabase can wipe a real database, which happens
     * when a cached config makes Laravel ignore phpunit.xml.
     */
    protected function setUpTraits()
    {
        $connection = config('database.default');

        if (config("database.connections.$connection.database") !== ':memory:') {
            throw new RuntimeException(
                "Tests must use the in-memory database, got [$connection]. Run: php artisan optimize:clear"
            );
        }

        return parent::setUpTraits();
    }
}
