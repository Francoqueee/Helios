# =========================================================
# Stage 1: Compilar frontend Angular 20 en producción
# =========================================================
FROM node:22-alpine AS frontend-build

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npx ng build --configuration production

# =========================================================
# Stage 2: Backend Laravel 12 + Apache sirviendo API y SPA
# =========================================================
FROM php:8.2-apache

RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip libpq-dev libpng-dev libjpeg62-turbo-dev libfreetype6-dev libwebp-dev libzip-dev libicu-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j$(nproc) pdo pdo_pgsql pdo_mysql gd zip intl bcmath \
    && a2enmod rewrite headers \
    && rm -rf /var/lib/apt/lists/*

# Límites de subida de imágenes (retratos, galería, poses, tienda)
RUN printf "upload_max_filesize = 20M\npost_max_size = 25M\nmemory_limit = 256M\n" \
    > /usr/local/etc/php/conf.d/helios.ini

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Backend Laravel
COPY backend/ /var/www/html/backend/
RUN cd /var/www/html/backend \
    && composer install --no-dev --optimize-autoloader --no-interaction --prefer-dist

# Frontend compilado en la ruta que lee backend/routes/web.php
COPY --from=frontend-build /app/frontend/dist/frontend/browser /var/www/html/frontend/dist/frontend/browser

# Configurar Apache apuntando a backend/public
RUN sed -i 's!/var/www/html!/var/www/html/backend/public!g' /etc/apache2/sites-available/000-default.conf \
    && printf "<Directory /var/www/html/backend/public>\n    Options -Indexes +FollowSymLinks\n    AllowOverride All\n    Require all granted\n</Directory>\n" \
    > /etc/apache2/conf-available/helios.conf \
    && a2enconf helios

# Script de arranque (normaliza CRLF por si se edita desde Windows)
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh && chmod +x /usr/local/bin/entrypoint.sh

EXPOSE 10000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
