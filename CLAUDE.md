# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Tickety is a time-tracking app in an early stage: `backend/` is a Laravel 13 API and `frontend/` is a React 19 + TypeScript + Vite SPA (sign-in, the admin layout and the project screens so far). Architecture decisions live in `docs/adr/`, written in Spanish.

## Commands

Everything runs in Docker Compose. From the repo root:

```sh
make dev        # build, start, install, migrate and seed demo data; safe to repeat
make install    # composer install + bun install, inside containers
make logs
make shell      # bash in the PHP container
make down
```

The app is at http://localhost:8000 (Mailpit at :8025, Postgres at :5432).

`make dev` seeds demo accounts (`DemoSeeder`) only when there is no workspace. To set up a workspace with your own data instead, use `php artisan tickety:install` on an unseeded database.

Backend:

```sh
docker compose exec app composer test
docker compose exec app php artisan test tests/Feature/ExampleTest.php
docker compose exec app php artisan test --filter=test_name
docker compose exec app vendor/bin/pint            # format; add --test to only check
docker compose exec app php artisan route:list     # includes the routes Fortify registers
```

Frontend (Bun, not npm):

```sh
docker compose exec frontend bun run build         # type-check and build
docker compose exec frontend bunx biome check      # lint and format check; --write to fix
docker compose exec frontend bun run test          # Vitest
```

CI (`.github/workflows/ci.yml`, on PRs to `main` and on pushes to it) builds the stack, migrates, requests `/up`, then runs the backend tests, `pint --test`, `biome ci`, the frontend build, the frontend tests and dependency audits. A separate job requires every commit to be signed off (`git commit -s`).

`backend/package.json`, `vite.config.js` and `resources/` are Laravel skeleton leftovers; the UI belongs in `frontend/`.

## Code conventions

Full rationale in `docs/adr/0003-convenciones-de-codigo.md`. `scripts/check-line-limit.sh` enforces the line limit in CI and in a Claude Code hook.

- Frontend files have a hard limit of 200 lines (aim for 150). The backend has no limit.
- Before creating a view or component, look for one to reuse. Generic components go in `components/ui/`. Define design tokens once (`frontend/src/styles/index.css`).
- `frontend/src` layout: screens in `views/<domain>/`; their domain pieces in `features/<domain>/{components,api,hooks}/`; entity types in `types/`, closed sets of values are TypeScript `enum`s in `constants/enums/`, named like the PHP ones; constants in folders under `constants/` (`enums/`, `navigation/`, `paths/`, `routes/` with one file per domain); never write a screen URL by hand, use `paths`; no loose files; tests in `tests/<domain>/`. Centralise what is shared.
- Every screen renders through `PageLayout`, which gives it breadcrumbs, and every modal through `ModalLayout`. Never use `window.confirm`: call `confirm()` or `confirmDiscard()` from `lib/confirm`. Route screens are loaded with `lazyRouteComponent`. Secondary screens also set `backTo` and call `useDirtyForm`; `AdminLayout` asks before unsaved changes are lost (closing the tab keeps the browser's own warning).
- UI text is never hard-coded: add the key to both `frontend/src/i18n/locales/en` and `es`. Keys are type-checked (`types/i18next.d.ts`), so type a variable that holds one by its literals, not as `string`.
- Backend layers: thin controllers; Form Requests for validation and authorization; one Action per use case; Services only for logic shared by several Actions or for external integrations; Policies for permissions; API Resources for output. No repository layer over Eloquent.

## Architecture

### Single origin (ADR 0001)

Caddy in the `app` container (FrankenPHP) is the only entry point. `docker/Caddyfile` sends `/api`, `/api/*`, `/sanctum/*` and `/up` to Laravel and **everything else to the Vite dev server**. So there is no CORS, and a backend route outside those paths is unreachable from the browser. The Caddyfile is copied into the image, so changes need `docker compose build app`.

### Authentication

Session cookies only; no tokens are stored in the browser. The client fetches `/sanctum/csrf-cookie`, then sends the `XSRF-TOKEN` value back in the `X-XSRF-TOKEN` header.

- **Fortify** provides login and logout under `/api/auth` (`prefix` in `config/fortify.php`), with the `web` middleware and `views` disabled. These routes are not in `routes/`. Other Fortify features (registration, password reset, 2FA, passkeys) are commented out in the config, although their actions and migrations already exist.
- **Sanctum** protects the app's own routes with `auth:sanctum`. `statefulApi()` in `bootstrap/app.php` applies the session only when the request's `Origin` or `Referer` matches `config/sanctum.php`'s stateful domains, so non-browser clients must send one.
- **Login throttling** is `app/Support/Auth/ProgressiveLoginRateLimiter`, bound over Fortify's `LoginRateLimiter` in `FortifyServiceProvider`: after 5 failures the lockout escalates from 1 minute to 1 hour. It only applies while `fortify.limiters.login` is `null`. Attempts are counted in the `limiter` cache store: Redis, falling back to the database.

### Routes

`routes/api.php` only `require`s one file per domain from `routes/api/`.

### One running timer per user (ADR 0002, not implemented yet)

Enforce it with a PostgreSQL partial unique index on `user_id` for rows with no end time, not with an application-level check. The backend catches the violation and returns 409.

### Upgrades

Tickety is self-hosted, so existing installations upgrade in place: add new migrations instead of editing existing ones, and make new columns nullable or give them a default.

### Database in tests

Tests run on PostgreSQL, in a separate `tickety_test` database that `make dev` creates. `tests/TestCase.php` refuses any database whose name does not end in `_test`.

## API requests

`docs/bruno/` holds a Bruno collection for calling the API by hand.
