<?php
// Small file-based limit on login attempts, so passwords cannot be guessed
// at speed. Works on shared hosting with no extra database table.

const LOGIN_MAX_FAILURES = 5;
const LOGIN_WINDOW_SECONDS = 900; // 15 minutes

function login_limit_path(string $key): string
{
    return sys_get_temp_dir() . '/pt_login_' . hash('sha256', $key) . '.json';
}

// Failure times inside the window for this key.
function login_failures(string $key, ?int $now = null): array
{
    $now = $now ?? time();
    $path = login_limit_path($key);
    if (!is_file($path)) return [];
    $times = json_decode((string)@file_get_contents($path), true);
    if (!is_array($times)) return [];
    return array_values(array_filter($times, function ($t) use ($now) {
        return is_int($t) && $t > $now - LOGIN_WINDOW_SECONDS;
    }));
}

function login_is_locked(string $key, ?int $now = null): bool
{
    return count(login_failures($key, $now)) >= LOGIN_MAX_FAILURES;
}

function login_record_failure(string $key, ?int $now = null): void
{
    $now = $now ?? time();
    $times = login_failures($key, $now);
    $times[] = $now;
    @file_put_contents(login_limit_path($key), json_encode($times), LOCK_EX);
}

function login_clear(string $key): void
{
    @unlink(login_limit_path($key));
}
