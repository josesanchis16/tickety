.PHONY: dev down logs shell install

EXEC = docker compose exec -T app

# Safe to run again: it keeps an existing .env, APP_KEY and data.
dev:
	@test -f backend/.env || cp backend/.env.example backend/.env
	docker compose up -d --build --wait
	# The frontend installs its dependencies when it starts, so restart a running one.
	docker compose restart frontend
	docker compose up -d --wait frontend
	$(EXEC) composer install --no-interaction
	@grep -q '^APP_KEY=base64:' backend/.env || $(EXEC) php artisan key:generate
	# Tests wipe their database, so they get their own.
	@docker compose exec -T postgres psql -U tickety -d tickety -tAc "SELECT 1 FROM pg_database WHERE datname = 'tickety_test'" | grep -q 1 \
		|| docker compose exec -T postgres createdb -U tickety tickety_test
	$(EXEC) php artisan migrate
	$(EXEC) php artisan db:seed
	@printf '\nTickety is running\n  App      http://localhost:8000\n  Mailpit  http://localhost:8025\n'

down:
	docker compose down

logs:
	docker compose logs -f

shell:
	docker compose exec app bash

install:
	docker compose exec app composer install
	docker compose run --rm frontend bun install
