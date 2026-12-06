.PHONY: dev down logs shell install

dev:
	docker compose up -d

down:
	docker compose down

logs:
	docker compose logs -f

shell:
	docker compose exec app bash

install:
	docker compose exec app composer install
	docker compose run --rm frontend bun install
