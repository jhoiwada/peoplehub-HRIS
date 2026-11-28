<?php

namespace App\Domain\Audit\Listeners;

use App\Domain\Audit\Actions\RecordAuditAction;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Events\Dispatcher;

class AuthenticationAuditSubscriber
{
    public function __construct(
        protected RecordAuditAction $recorder
    ) {}

    public function handleLogin(Login $event): void
    {
        $user = $event->user;
        $this->recorder->execute(
            logName: 'auth',
            description: "Pengguna {$user->name} ({$user->email}) berhasil masuk ke sistem.",
            event: 'login',
            subject: $user,
            causer: $user,
            properties: [
                'ip' => request()?->ip(),
                'user_agent' => request()?->userAgent(),
            ],
            severity: 'info'
        );
    }

    public function handleLogout(Logout $event): void
    {
        $user = $event->user;
        if (! $user) {
            return;
        }

        $this->recorder->execute(
            logName: 'auth',
            description: "Pengguna {$user->name} ({$user->email}) keluar dari sistem.",
            event: 'logout',
            subject: $user,
            causer: $user,
            properties: [
                'ip' => request()?->ip(),
                'user_agent' => request()?->userAgent(),
            ],
            severity: 'info'
        );
    }

    public function handleFailed(Failed $event): void
    {
        $attemptedEmail = $event->credentials['email'] ?? 'tidak diketahui';

        $this->recorder->execute(
            logName: 'auth',
            description: "Percobaan masuk gagal untuk akun: {$attemptedEmail}",
            event: 'failed_login',
            subject: $event->user,
            causer: null,
            properties: [
                'attempted_email' => $attemptedEmail,
                'ip' => request()?->ip(),
                'user_agent' => request()?->userAgent(),
            ],
            severity: 'warning'
        );
    }

    public function handlePasswordReset(PasswordReset $event): void
    {
        $user = $event->user;
        $this->recorder->execute(
            logName: 'auth',
            description: "Kata sandi akun {$user->name} ({$user->email}) berhasil diperbarui.",
            event: 'password_reset',
            subject: $user,
            causer: $user,
            properties: [
                'ip' => request()?->ip(),
                'user_agent' => request()?->userAgent(),
            ],
            severity: 'warning'
        );
    }

    public function subscribe(Dispatcher $events): array
    {
        return [
            Login::class => 'handleLogin',
            Logout::class => 'handleLogout',
            Failed::class => 'handleFailed',
            PasswordReset::class => 'handlePasswordReset',
        ];
    }
}
