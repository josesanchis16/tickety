<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class LoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_log_in_with_valid_credentials(): void
    {
        $user = User::factory()->create();

        $this->attemptLogin($user)->assertOk();

        $this->assertAuthenticatedAs($user);
    }

    public function test_user_cannot_log_in_with_a_wrong_password(): void
    {
        $user = User::factory()->create();

        $this->attemptLogin($user, 'wrong-password')->assertJsonValidationErrors('email');

        $this->assertGuest();
    }

    public function test_guest_cannot_see_the_current_user(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
    }

    public function test_authenticated_user_can_see_themselves(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', $user->email);
    }

    public function test_user_can_log_out(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->postJson('/api/auth/logout')->assertNoContent();

        $this->assertGuest('web');
    }

    public function test_lockout_escalates_after_repeated_failures(): void
    {
        $this->freezeTime();
        $user = User::factory()->create();

        $this->failLogin($user, times: 5);
        $this->attemptLogin($user)->assertTooManyRequests();

        // First lockout lasts 1 minute.
        $this->travel(61)->seconds();
        $this->failLogin($user, times: 5);

        // Second lockout lasts 5 minutes, so 1 minute is no longer enough.
        $this->travel(61)->seconds();
        $this->attemptLogin($user)->assertTooManyRequests();

        $this->travel(240)->seconds();
        $this->attemptLogin($user)->assertOk();
    }

    public function test_unknown_email_and_wrong_password_get_the_same_answer(): void
    {
        $user = User::factory()->create();

        $wrongPassword = $this->attemptLogin($user, 'wrong-password');
        $unknownEmail = $this->postJson('/api/auth/login', [
            'email' => 'nobody@example.com',
            'password' => 'wrong-password',
        ]);

        $unknownEmail->assertStatus($wrongPassword->status())->assertExactJson($wrongPassword->json());
    }

    public function test_lockout_still_applies_when_redis_is_down(): void
    {
        config([
            'cache.limiter' => 'limiter',
            'database.redis.cache.host' => '127.0.0.1',
            'database.redis.cache.port' => 1,
            'database.redis.cache.max_retries' => 0,
        ]);
        $user = User::factory()->create();

        $this->failLogin($user, times: 5);

        $this->attemptLogin($user)->assertTooManyRequests();
    }

    private function attemptLogin(User $user, string $password = 'password'): TestResponse
    {
        return $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => $password,
        ]);
    }

    private function failLogin(User $user, int $times): void
    {
        for ($i = 0; $i < $times; $i++) {
            $this->attemptLogin($user, 'wrong-password')->assertUnprocessable();
        }
    }
}
