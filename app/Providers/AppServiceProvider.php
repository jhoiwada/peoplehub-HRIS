<?php

namespace App\Providers;

use App\Domain\Audit\Listeners\AuthenticationAuditSubscriber;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        Gate::before(function ($user, $ability) {
            return $user->hasRole('super_admin') ? true : null;
        });

        RateLimiter::for('sensitive-pii', function (Request $request) {
            $key = $request->user()?->id ? 'user:'.$request->user()->id : $request->ip();

            return Limit::perMinute(30)->by($key);
        });

        RateLimiter::for('attendance-punch', function (Request $request) {
            $key = $request->user()?->id ? 'user:'.$request->user()->id : $request->ip();

            return Limit::perMinute(20)->by($key);
        });

        Event::subscribe(AuthenticationAuditSubscriber::class);
    }
}
