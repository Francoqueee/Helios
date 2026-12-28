#!/usr/bin/env bash
set -euo pipefail

PORT="${PORT:-10000}"

# Ajustar Apache al puerto dinámico que asigna Render
sed -i "s/Listen [0-9]\+/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -i "s/<VirtualHost \*:[0-9]\+>/<VirtualHost *:${PORT}>/g" /etc/apache2/sites-available/000-default.conf

cd /var/www/html/backend

mkdir -p storage/framework/sessions storage/framework/views storage/framework/cache/data storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

php artisan storage:link || true
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Aplicar migraciones en PostgreSQL (Supabase)
php artisan migrate --force

# Crear Superadmin + mercader inicial si están definidas las variables
if [ -n "${SUPERADMIN_EMAIL:-}" ] && [ -n "${SUPERADMIN_PASSWORD:-}" ]; then
    php artisan db:seed --force
fi

exec apache2-foreground
