# Remediation status — 2026-11-29

All CRITICAL and HIGH findings from `docs/CODE-REVIEW-2026-11-16.md` are closed
or explicitly blocked by an external dependency.

## Open

| Item     | Type      | Why it is still open                                                                                                                                    |
| -------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| INF-H1   | HIGH, ops | Production state holds `environment=dev` names, including RDS. Choose an option in `docs/runbooks/INF-H1-state-migration.md`.                           |
| INF-H3   | HIGH, ext | Code path implemented (`enable_https` + `certificate_arn`); blocked only on an issued ACM certificate/domain. See `docs/runbooks/INF-H3-enable-tls.md`. |
| LOW tail | LOW, deps | TypeScript 7 and Expo 58 are majors that require an SDK migration; codegen plugins track their own release line.                                        |

## Deferred by decision

- History rewrite for the leaked credentials: values were rotated; rewriting
  1,359 SHAs would break forks/PRs for no security gain.

## Closed since the last status update

- ML-H4: the registry champion is the full 5-seed PyFunc, not the seed-0 member.
- ML-M8: versioned champion publish with a pointer written last; S3 tar unchanged.
- ML-M1: HPO reuses the featurised base and recomputes only labels.
- ML-M10: OHLCV rows stream through a cursor; no Record/list materialisation.
- ML-M25: private networking is code-ready behind `enable_private_networking`.
- INF-M15: persistent MCP RS256 key in Secrets Manager.

## Verification

CI runs backend, frontend, Rust, Docker, Airflow, IaC, secret and CodeQL checks
on every PR. Each batch merged only on 15/15 green.

## Reproduce the checks locally

```bash
cd backend && uv run pytest -q          # DB-backed; needs Postgres/Redis
cd backend && uv run pytest tests/ml -q --noconftest
cd frontend && npx tsc --noEmit && npm test -- --runInBand
terraform -chdir=terraform fmt -check -recursive
npx expo install --check
shellcheck terraform/scripts/*.sh airflow/scripts/*.sh backend/ml/build-and-push.sh
make check-state-names          # needs AWS creds + initialised terraform backend
```

## Maintenance cadence

- Monthly: `npm outdated` and `uv lock --upgrade --dry-run`; take patch/minor only.
- Quarterly: `make check-state-names` before any `environment` change.
- On every deploy: CI shellcheck, `terraform validate`, and Expo dependency check.
