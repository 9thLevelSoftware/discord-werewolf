# CI migration: GitHub Actions to GitLab CI

GitLab pipeline: `.gitlab-ci.yml`. Runner: shared docker group runner (keep jobs lean).
`.github/workflows/` is left untouched.

## Workflow mapping

| GitHub workflow / job | GitLab job(s) | Notes |
| --- | --- | --- |
| `ci.yml` / `verify` (install, `pnpm typecheck`, `pnpm test`, `pnpm build`) | `verify` | Same steps and order, same toolchain (Node 24 via `node:24.22.3-bookworm-slim`, pnpm 9.15.9 from `packageManager`). Adds a JUnit report per package (shown in the pipeline Tests tab) and a `wrangler deploy --dry-run` bundle check of the Worker (no credentials). Artifacts: `apps/client/dist/`, `worker-dist/` (1 week). |
| (new) | `dependency-audit` | `pnpm audit --audit-level=high`. Non-blocking for now: main's lockfile already has advisories (see below). |
| (new) | `gitleaks` | `zricethezav/gitleaks:v8.30.1`, scans only the pushed / MR commit range. |
| `concurrency` (cancel in-progress on non-main) | `workflow:auto_cancel:on_new_commit: interruptible` (`none` on `main`) | All jobs are `interruptible`; as on GitHub, `main` pipelines are never auto-cancelled. |
| `on: push main` / `pull_request main` | `workflow:rules` | MR pipelines, branch push pipelines (skipped when the branch has an open MR), schedules and manual "Run pipeline". |

Caching: pnpm store cached under a key derived from `pnpm-lock.yaml`.
Coverage is not reported: no vitest coverage provider (`@vitest/coverage-v8`) is installed.

## Deploy / release jobs

None. The GitHub workflow uses no `secrets.*` and deploys nothing; Worker deploys
(`pnpm deploy` -> `wrangler deploy`) are run by hand and were not added to CI.

## Dropped workflows

None (the repo has only `ci.yml`).

## Known pre-existing findings

`dependency-audit` fails on the unchanged main lockfile (`654902b`): 2 critical
(`tinypool` 1.1.1 via vitest 3.2.7, dev only: GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr),
1 high (`zod` <4.6.6, GHSA-mrhx-c7xc-m3w5; a direct runtime dependency of
`packages/protocol`, so it ships), 4 moderate. The migration branch changes only
`.gitlab-ci.yml` and `CI_MIGRATION.md`, so these come from main's lockfile. Remove `allow_failure` once fixed.

## Variables to add in GitLab

All optional: `verify` carries the same defaults the GitHub workflow used (`vars.X || 'default'`);
a project CI/CD variable of the same name overrides them.

| Variable | Used by | Masked / protected | Where to get the value |
| --- | --- | --- | --- |
| `VITE_DISCORD_CLIENT_ID` | `verify` (client build) | No / No (public, bundled into the client) | Discord Developer Portal -> application ID (GitHub repo variable of the same name) |
| `VITE_SUPABASE_URL` | `verify` | No / No (public) | Supabase -> Project Settings -> API |
| `VITE_SUPABASE_HOST` | `verify` | No / No (public) | Host part of `VITE_SUPABASE_URL` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `verify` | No / No (publishable key, public by design) | Supabase -> Project Settings -> API keys |
