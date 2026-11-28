<?php

declare(strict_types=1);

use App\Domain\Attendance\Support\Haversine;

test('haversine returns zero meters for identical coordinates', function () {
    $distance = Haversine::calculate(-6.2255880, 106.8081230, -6.2255880, 106.8081230);
    expect($distance)->toBe(0);
});

test('haversine accurately calculates distance between monas and scbd jakarta', function () {
    $monasLat = -6.1753924;
    $monasLng = 106.8271528;

    $scbdLat = -6.2255880;
    $scbdLng = 106.8081230;

    $distance = Haversine::calculate($monasLat, $monasLng, $scbdLat, $scbdLng);

    // Great circle distance is ~5.94 km
    expect($distance)->toBeGreaterThan(5800)
        ->and($distance)->toBeLessThan(6100);
});

test('haversine detects small radius proximity under 100 meters', function () {
    // Point A in SCBD
    $latA = -6.2255880;
    $lngA = 106.8081230;

    // Point B ~55 meters away (approx 0.0005 deg latitude)
    $latB = -6.2255880 + 0.0005;
    $lngB = 106.8081230;

    $distance = Haversine::calculate($latA, $lngA, $latB, $lngB);

    expect($distance)->toBeGreaterThan(45)
        ->and($distance)->toBeLessThan(65);
});
