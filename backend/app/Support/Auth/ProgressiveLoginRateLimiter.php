<?php

namespace App\Support\Auth;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Laravel\Fortify\LoginRateLimiter;

class ProgressiveLoginRateLimiter extends LoginRateLimiter
{
    private const MAX_ATTEMPTS = 5;

    private const STEPS = [60, 300, 900, 3600];

    public function tooManyAttempts(Request $request): bool
    {
        return $this->availableIn($request) > 0;
    }

    public function availableIn(Request $request): int
    {
        $until = Cache::get('login:until:'.$this->throttleKey($request), 0);

        return max(0, $until - now()->timestamp);
    }

    public function increment(Request $request): void
    {
        $key = $this->throttleKey($request);

        Cache::add("login:fails:$key", 0, now()->addHour());
        $fails = Cache::increment("login:fails:$key");

        if ($fails >= self::MAX_ATTEMPTS) {
            Cache::add("login:level:$key", 0, now()->addDay());
            $level = Cache::increment("login:level:$key") - 1;
            $seconds = self::STEPS[min($level, count(self::STEPS) - 1)];

            Cache::put("login:until:$key", now()->addSeconds($seconds)->timestamp, $seconds);
            Cache::forget("login:fails:$key");
        }
    }

    public function clear(Request $request): void
    {
        $key = $this->throttleKey($request);

        Cache::forget("login:fails:$key");
        Cache::forget("login:level:$key");
        Cache::forget("login:until:$key");
    }
}
