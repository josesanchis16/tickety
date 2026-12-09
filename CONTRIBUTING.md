# Contributing to Tickety

Thanks for helping. By taking part you agree to follow the [code of conduct](CODE_OF_CONDUCT.md).

Found a security problem? Do not open an issue: see [SECURITY.md](SECURITY.md).

## Before you start

Tickety is in early development. Open an issue before working on anything larger than a small fix, so we can agree on the approach first. Issues labelled `good first issue` are a good place to begin.

## Set up

Follow [Getting started](README.md#getting-started): `make dev` is all you need.

## Code

- Architecture decisions are in [`docs/adr/`](docs/adr/) (written in Spanish). Code, comments and commit messages are in English.
- Backend: thin controllers, Form Requests for validation and authorization, one Action per use case, Policies for permissions, API Resources for output.
- Frontend: look for a component to reuse before creating one. No file in `frontend/src` may exceed 200 lines.
- Tickety is self-hosted and existing installations upgrade in place: add new migrations instead of editing released ones, and make new columns nullable or give them a default.

## Checks

CI runs these on every pull request. Run them before you open one:

```sh
docker compose exec app composer test
docker compose exec app vendor/bin/pint --test
docker compose exec frontend bunx biome ci
docker compose exec frontend bun run test
docker compose exec frontend bun run build
./scripts/check-line-limit.sh
```

## Pull requests

1. Branch from an up-to-date `main`, for example `feat/short-name` or `fix/short-name`.
2. Write commits following [Conventional Commits](https://www.conventionalcommits.org/).
3. Add or update tests, and add a line to [CHANGELOG.md](CHANGELOG.md) when users or operators will notice the change.
4. Keep each pull request to one subject. They are squash merged.

## Changes to the build and checks

CI runs with the files of the pull request itself, so a change to them can alter what the checks verify. Reviewers look closely at any change to:

- `.github/`
- `scripts/`
- `compose.yml`, `docker/` and `Makefile`
- `composer.json` and `package.json`

Keep such changes in their own pull request, or explain in the description why they are needed.

## Sign your commits

Every commit needs a `Signed-off-by` line, which certifies that you have the right to submit the code under the project's license, as described in the [Developer Certificate of Origin](https://developercertificate.org/). Add it with:

```sh
git commit -s
```

CI rejects pull requests with unsigned commits. To sign the commits you already made on your branch:

```sh
git rebase --signoff main
git push --force-with-lease
```

Contributions are licensed under the [AGPL-3.0-or-later](LICENSE).
