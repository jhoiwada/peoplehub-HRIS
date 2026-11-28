#!/usr/bin/env bash
# ==============================================================================
# PeopleHub Production Deployment Script
# Digunakan untuk otomatisasi deployment pada server produksi (Ubuntu / Linux VPS)
# ==============================================================================

set -e

echo "🚀 [1/7] Mengaktifkan Mode Pemeliharaan (Maintenance Mode)..."
php artisan down --retry=60 || true

echo "📦 [2/7] Menginstal Dependensi PHP (Composer No-Dev)..."
composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader

echo "🎨 [3/7] Mengompilasi Aset Frontend Produksi (Vite)..."
if command -v npm &> /dev/null; then
    npm ci --prefer-offline --no-audit
    npm run build
    rm -f public/hot
fi

echo "🗄️ [4/7] Menjalankan Migrasi Skema Database..."
php artisan migrate --force

echo "🔗 [5/7] Memastikan Symlink Penyimpanan Publik Terhubung..."
php artisan storage:link || true

echo "⚡ [6/7] Mengoptimalkan Cache Konfigurasi, Rute, dan Tampilan..."
php artisan optimize:clear
php artisan optimize

echo "✅ [7/7] Menonaktifkan Mode Pemeliharaan..."
php artisan up

echo "🎉 Deployment PeopleHub Berhasil Selesai!"
