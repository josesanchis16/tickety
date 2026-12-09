---
name: issue
description: Implement one Tickety requirement (TKY-*) from plan to commit
argument-hint: <TKY-ID>
disable-model-invocation: true
---

Implement requirement `$ARGUMENTS`. Chat in Spanish; code and commits in English.

1. **Read the requirement.** `textutil -convert txt -stdout docs/tickety_requisitos.docx | grep -n -B3 -A10 "$ARGUMENTS"`. Also read related business rules. If the ID is missing or ambiguous, ask.
2. **Read the conventions** in `docs/adr/0003-convenciones-de-codigo.md` and any other relevant ADR.
3. **Search for reuse** in `frontend/src` and `backend/app`. Run `gh issue list --label partial` and note which half-done requirements this one touches or can finish.
4. **Propose a plan** and wait for approval. It must list: files to create or change; existing components or classes to reuse; why each new one is needed; tests.
5. **Branch** from an up-to-date `main`: `feat/<tky-id>-<short-name>`.
6. **Implement** with tests. Explain the decisions worth learning from.
7. **Verify**, all of these must pass:
   - `docker compose exec app composer test`
   - `docker compose exec app vendor/bin/pint --test`
   - `docker compose exec frontend bunx biome ci`
   - `docker compose exec frontend bun run build`
   - `docker compose exec frontend bun run test`
   - `./scripts/check-line-limit.sh`
8. **Show the diff summary** and wait for the user's review.
9. **Commit** with Conventional Commits, referencing the ID, signed off (`git commit -s`). No mention of Claude.
10. **Track what is left.** If part of the requirement is missing, keep its GitHub issue open, label it `partial` and write what is left; otherwise put `Closes #<issue>` in the PR body.
11. **Stop.** Give the user the `git push` and `gh pr create` commands; they push and merge.
