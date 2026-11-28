<?php

test('public registration is disabled by default', function () {
    $this->get('/register')->assertForbidden();

    $this->post('/register', [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ])->assertForbidden();
});

test('registration screen can be rendered when explicitly enabled', function () {
    config(['peoplehub.allow_registration' => true]);

    $response = $this->get('/register');

    $response->assertStatus(200);
});

test('new users can register when explicitly enabled', function () {
    config(['peoplehub.allow_registration' => true]);

    $response = $this->post('/register', [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'password',
        'password_confirmation' => 'password',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
});
