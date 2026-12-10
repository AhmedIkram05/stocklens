# StockLens — Remediation Log

> **Status, 2026-12-10: Historical plan.** Historical ledger retained as record of what shipped. Do not use as current instructions.

Running record of the work that closed `docs/CODE-REVIEW-2026-11-16.md`.
The review itself is the findings register; this is what actually shipped.

| Batch                              | PR   | Findings closed                                                                    |
| ---------------------------------- | ---- | ---------------------------------------------------------------------------------- |
| Credential containment             | #367 | FE-C1, INF-C1, INF-C3, INF-H7, INF-M24                                             |
| Auth hardening                     | #369 | BE-C2, BE-C3, BE-M13                                                               |
| Migration truth                    | #370 | BE-C4, BE-C6, BE-M15, BE-L19                                                       |
| MCP dead path                      | #371 | BE-L18, BE-L24                                                                     |
| Currency / FX                      | #373 | BE-D2, BE-D11, BE-D12, BE-M27, BE-L38                                              |
| Newest-N queries                   | #374 | BE-D3, BE-D7                                                                       |
| Performance series                 | #375 | BE-D1, BE-D9, BE-D10, BE-M31, BE-M32                                               |
| Prediction off-loop                | #376 | BE-D14                                                                             |
| JSONB encoding                     | #377 | BE-D13                                                                             |
| Backend runtime                    | #378 | BE-C1, BE-C5, BE-C7, BE-M12, BE-M14, BE-L16, BE-L17, BE-L22                        |
| GraphQL / MCP / receipts endpoints | #380 | BE-M8, BE-M9, BE-M10, BE-M11, BE-L20, BE-L21, BE-D4, BE-D5, BE-M35                 |
| MCP body bound                     | #381 | follow-up to BE-M9 / BE-L20                                                        |
| Drift / market                     | #382 | BE-D6, BE-M16, BE-M17, BE-M20, BE-M21, BE-M36, BE-L46, BE-L47                      |
| Agent tools                        | #383 | BE-D8, BE-D15, BE-M25, BE-M26, BE-M28, BE-M29, BE-M30, BE-M34                      |
| Frontend money / session           | #384 | FE-C2, FE-C3, FE-H5, FE-H6, FE-H7, FE-H14, FE-H16, FE-M39, FE-M40, FE-M41          |
| ML / Airflow critical              | #385 | ML-C1, ML-C2, ML-H1, ML-H6, ML-M11, ML-M12, ML-M14, ML-M15, INF-C2                 |
| Infra security                     | #386 | INF-H2, INF-H9, INF-H10, INF-M1, INF-M3, INF-M4, INF-M26                           |
| Frontend device security           | #387 | FE-H11, FE-H12, FE-H13, FE-M32, FE-M33, FE-M43                                     |
| ML image runtime                   | #388 | ML-C3, ML-H5                                                                       |
| Frontend projections               | #389 | FE-H8, FE-H9, FE-H10, FE-H15, FE-H17, FE-M37                                       |
| Receipts validation                | #390 | BE-M18, BE-M22, BE-M24, BE-L40, BE-L41, BE-L45, BE-L48                             |
| Frontend polling / error           | #391 | FE-M19, FE-M20, FE-M21, FE-M22, FE-M23, FE-M24, FE-M25, FE-M38                     |
| Frontend cleanup                   | #392 | FE-M34, FE-M35, FE-M36, FE-M42, FE-M45, FE-M46, FE-M47, FE-L54, FE-L55, FE-L56     |
| ML promotion                       | #393 | ML-H2, ML-M6, ML-L20, ML-H4 (race half)                                            |
| Backend cleanup                    | #394 | BE-L43, BE-L42, BE-L44, BE-L25                                                     |
| Frontend tail                      | #395 | FE-M44, FE-L50, FE-L51, FE-L53, FE-L57, FE-L48 (partial)                           |
| ML cleanup                         | #396 | ML-M13, ML-M3, ML-M4, ML-L21, ML-L23, ML-L24                                       |
| Infra final                        | #397 | INF-M11, INF-M12, INF-M13, INF-M6, INF-M7, INF-M23                                 |
| Infra high                         | #398 | INF-H4, INF-H5, INF-H6                                                             |
| Backend leftovers                  | #399 | BE-M19, BE-M33, BE-C1 (user keying)                                                |
| Frontend tail 2                    | #400 | FE-H18, FE-M28, FE-M29, FE-M30                                                     |
| ML leftovers                       | #401 | ML-M2, ML-M5, ML-M7, ML-L22, ML-L27                                                |
| Security tail                      | #402 | BE-L23, FE-L52                                                                     |
| Infra tail                         | #411 | budget guard, ECR immutability, dev tfvars, Node 22, log retention, Trivy/validate |
| Dead schemas                       | #412 | BE-L39                                                                             |
| OCR + request bounds               | #413 | BE-M23, FE-M31                                                                     |
| Infra runtime                      | #414 | INF-M2, INF-M10, INF-M8, INF-M9, INF-M15                                           |
| ML dead code / docs                | #415 | ML-L17, ML-L18, ML-L32 (partial)                                                   |
| Frontend dead code                 | #416 | FE-L48 (partial)                                                                   |
| Final backend/frontend cleanup     | #417 | BE-L37, ML-L30                                                                     |
| CI pins / eval runtime             | #418 | CI LOW: action pinning, eval PG18, uv frozen, matrix key, eval timeout             |
| Docs close-out                     | #419 | Remaining/deferred ledger, plan contract                                           |
| Repo hygiene                       | #420 | compose pins, stale mocks, receipt source, uuid type                               |
| WS subscription cap                | #421 | BE-M8 (per-socket cap), INF-H1 runbook, FE-L49 note                                |
| ML array fill                      | #422 | ML-M10 (first step)                                                                |
| CI runner bounds                   | #423 | deploy timeouts, eval Python 3.13, compose password                                |
| ML HPO reuse                       | #425 | ML-M1                                                                              |
| ML publish/stream                  | #426 | ML-M8, ML-M10                                                                      |
| ML ensemble registry               | #427 | ML-H4                                                                              |
| Private networking                 | #428 | INF-M25 (gated code)                                                               |
| LOW tail                           | #429 | endpoint egress, LangSmith upsert, docstrings                                      |
| CIMD DNS guard                     | #431 | BE-L23 follow-up: CGNAT + IPv6/mixed-answer coverage                               |
| ML publish retention               | #432 | ML-M8 follow-up: keep two previous versions, slim `code_paths`                     |
| Dependency refresh                 | #433 | typings + graphql-ws (typings superseded by #439)                                  |
| Refresh reason result              | #434 | FE-H5 residual: no shared network flag                                             |
| INF-H1 runbook                     | #435 | corrected options + `terraform/scripts/check-state-names.sh`                       |
| Frontend timeout tests             | #436 | `fetchWithTimeout` abort/error branches                                            |
| Bootstrap pointer                  | #437 | fail closed on unreadable pointer; publish-order assertion                         |
| ShellCheck + make target           | #438 | script linting, `make check-state-names`                                           |
| Expo typings revert                | #439 | restore SDK 54 matrix (`@types/jest` 29, `@types/react` 19.1)                      |
| Refresh 5xx test                   | #440 | 503 keeps the session                                                              |
| Frontend regressions               | #443 | trade quote guard, conversation mapping, WS error frame, OCR cache isolation       |
| GraphQL auth refresh / WS dispose  | #444 | FE-M26, FE-M27                                                                     |
| Dependency sweep                   | #445 | expo 54.0.38, codegen patch, eslint patch, jest-fetch-mock                         |
| Remaining coverage                 | #446 | drift user binding, ingest threshold, today-bar filter                             |
| Gated ALB TLS                      | #442 | INF-H3 implementation (certificate still operational)                              |
| Status + verify target             | #447 | FE-M26/M27 recorded, `make verify`                                                 |
| Final coverage                     | #448 | MCP batch/params, text hash, seed dedupe, source mapping, projection race guard    |

## Deliberately deferred

| Finding | Why                                                                                                                          |
| ------- | ---------------------------------------------------------------------------------------------------------------------------- |
| INF-H1  | The production state holds `environment=dev` names, including RDS. Options are in `docs/runbooks/INF-H1-state-migration.md`. |
| INF-H3  | No domain/ACM certificate. The `enable_https` path is gated until one exists.                                                |

## What remains

| Item     | State                                                                                     |
| -------- | ----------------------------------------------------------------------------------------- |
| INF-H1   | Ops: pick pin-names, recreate, or state rm/import; verify with `make check-state-names`.  |
| INF-H3   | Blocked on a domain/ACM certificate.                                                      |
| LOW tail | TypeScript 7 and Expo 58 are SDK migrations; codegen majors track their own release line. |
