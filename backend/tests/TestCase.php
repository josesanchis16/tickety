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

        $database = (string) config("database.connections.$connection.database");

        if (! str_ends_with($database, '_test')) {
            throw new RuntimeException(
                "Tests must use a database ending in _test, got [$database]. Run: php artisan optimize:clear"
            );
        }

        return parent::setUpTraits();
    }
}
