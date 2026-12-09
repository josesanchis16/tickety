<?php

namespace App\Support\Auth;

use Illuminate\Contracts\Cache\Repository;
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
        $until = $this->cache()->get('login:until:'.$this->throttleKey($request), 0);

        return max(0, $until - now()->timestamp);
    }

    public function increment(Request $request): void
    {
        $key = $this->throttleKey($request);

        $this->cache()->add("login:fails:$key", 0, now()->addHour());
        $fails = $this->cache()->increment("login:fails:$key");

        if ($fails >= self::MAX_ATTEMPTS) {
            $this->cache()->add("login:level:$key", 0, now()->addDay());
            $level = $this->cache()->increment("login:level:$key") - 1;
            $seconds = self::STEPS[min($level, count(self::STEPS) - 1)];

            $this->cache()->put("login:until:$key", now()->addSeconds($seconds)->timestamp, $seconds);
            $this->cache()->forget("login:fails:$key");
        }
    }

    public function clear(Request $request): void
    {
        $key = $this->throttleKey($request);

        $this->cache()->forget("login:fails:$key");
        $this->cache()->forget("login:level:$key");
        $this->cache()->forget("login:until:$key");
    }

    private function cache(): Repository
    {
        return Cache::store(config('cache.limiter'));
    }
}
