<img src="docs/brand/tickety-a.png" alt="Tickety" width="320">

[![CI](https://github.com/josesanchis16/tickety/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/josesanchis16/tickety/actions/workflows/ci.yml)
[![License: AGPL-3.0-or-later](https://img.shields.io/badge/license-AGPL--3.0--or--later-blue)](LICENSE)

Self-hosted project and task manager with time tracking. Laravel API and React SPA.

> Early development: you can sign in, but there are no features or production setup yet.

## Requirements

- Docker with Docker Compose
- `make`
- On Windows, WSL2: clone and run the project inside the Linux file system

Ports 8000, 5173, 5432, 6379, 8025 and 1025 must be free.

## Getting started

```sh
git clone https://github.com/josesanchis16/tickety.git
cd tickety
make dev
```

The first run downloads images and dependencies, so it takes a few minutes. Then open:

| Service | URL |
|---|---|
| App | http://localhost:8000 |
| Mailpit (outgoing mail) | http://localhost:8025 |

Demo accounts, both with password `tickety-demo-password`:

| Email | Role |
|---|---|
| `admin@tickety.test` | Administrator |
| `user@tickety.test` | User |

These are for local development only.

## Everyday commands

```sh
make dev     # start, and apply new dependencies and migrations
make logs    # follow the logs
make shell   # shell in the PHP container
make down    # stop (data is kept)
```

Tests: `docker compose exec app composer test`.

## Roadmap

See [ROADMAP.md](ROADMAP.md) and the [project board](https://github.com/users/josesanchis16/projects/1).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License

See [LICENSE](LICENSE). Third-party resources are listed in [CREDITS.md](CREDITS.md).
