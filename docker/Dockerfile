FROM dunglas/frankenphp:1-php8.4-trixie

# Pinned: without a version, the installer fails to build redis 6.4.0.
RUN install-php-extensions pdo_pgsql redis-6.3.0 pcntl intl zip bcmath

RUN apt-get update \
 && apt-get install -y --no-install-recommends git unzip \
 && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY Caddyfile /etc/frankenphp/Caddyfile
