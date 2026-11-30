# StockLens

> Scan receipts → trade stocks with your spending → track portfolios with LSTM forecasts, AI agent & MCP tools. Built with FastAPI, PyTorch, LangGraph, Rust, Terraform, MCP.

<p align="center">
<a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&labelColor=000000&logo=python"></a>
<a href="https://docs.python.org/3/library/asyncio.html"><img src="https://img.shields.io/badge/asyncio-3776AB?style=for-the-badge&labelColor=000000&logo=python"></a>
<a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&labelColor=000000&logo=fastapi"></a>
<a href="https://graphql.org/"><img src="https://img.shields.io/badge/GraphQL-E10098?style=for-the-badge&labelColor=000000&logo=graphql"></a>
<a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&labelColor=000000&logo=typescript"></a>
<a href="https://reactnative.dev/"><img src="https://img.shields.io/badge/React_Native-61DAFB?style=for-the-badge&labelColor=000000&logo=react"></a>
<a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-000000?style=for-the-badge&labelColor=000000&logo=rust"></a>
<a href="https://www.langchain.com/langgraph"><img src="https://img.shields.io/badge/LangGraph-7C3AED?style=for-the-badge&labelColor=000000"></a>
<a href="https://pytorch.org/"><img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&labelColor=000000&logo=pytorch"></a>
<a href="https://modelcontextprotocol.io/"><img src="https://img.shields.io/badge/MCP-7C3AED?style=for-the-badge&labelColor=000000&logo=modelcontextprotocol"></a>
<a href="https://oauth.net/2/"><img src="https://img.shields.io/badge/OAuth_2.1-EB542E?style=for-the-badge&labelColor=000000&logo=auth0"></a>
<a href="https://aws.amazon.com/"><img src="https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&labelColor=000000&logo=amazonwebservices"></a>
<a href="https://aws.amazon.com/bedrock/"><img src="https://img.shields.io/badge/Bedrock-FF9900?style=for-the-badge&labelColor=000000&logo=amazonwebservices"></a>
<a href="https://aws.amazon.com/sagemaker/"><img src="https://img.shields.io/badge/SageMaker-232F3E?style=for-the-badge&labelColor=000000&logo=amazonwebservices"></a>
<a href="https://www.terraform.io/"><img src="https://img.shields.io/badge/Terraform-844FBA?style=for-the-badge&labelColor=000000&logo=terraform"></a>
<a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&labelColor=000000&logo=docker"></a>
<a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&labelColor=000000&logo=postgresql"></a>
<a href="https://redis.io/"><img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&labelColor=000000&logo=redis"></a>
<a href="https://airflow.apache.org/"><img src="https://img.shields.io/badge/Airflow-017CEE?style=for-the-badge&labelColor=000000&logo=apacheairflow"></a>
<a href="https://github.com/features/actions"><img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&labelColor=000000&logo=githubactions"></a>
<a href="https://mlflow.org/"><img src="https://img.shields.io/badge/MLflow-0194E2?style=for-the-badge&labelColor=000000&logo=mlflow"></a>
<a href="https://optuna.org/"><img src="https://img.shields.io/badge/Optuna-F97316?style=for-the-badge&labelColor=000000"></a>
<a href="https://expo.dev/"><img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&labelColor=000000&logo=expo"></a>
</p>

<p align="center">
  <a href="https://github.com/AhmedIkram05/stocklens/actions/workflows/ci.yml">
    <img src="https://github.com/AhmedIkram05/stocklens/actions/workflows/ci.yml/badge.svg" alt="CI">
  </a>
  <a href="https://github.com/AhmedIkram05/stocklens/actions/workflows/codeql.yml">
    <img src="https://github.com/AhmedIkram05/stocklens/actions/workflows/codeql.yml/badge.svg" alt="CodeQL">
  </a>
  <a href="https://github.com/AhmedIkram05/stocklens/actions/workflows/deploy.yml">
    <img src="https://github.com/AhmedIkram05/stocklens/actions/workflows/deploy.yml/badge.svg" alt="Deploy">
  </a>
  <a href="https://github.com/AhmedIkram05/stocklens/actions/workflows/eval.yml">
    <img src="https://github.com/AhmedIkram05/stocklens/actions/workflows/eval.yml/badge.svg" alt="Agent Eval">
  </a>
  <a href="https://codecov.io/gh/AhmedIkram05/stocklens">
    <img src="https://codecov.io/gh/AhmedIkram05/stocklens/branch/main/graph/badge.svg" alt="Codecov">
  </a>
</p>

<br/>

**StockLens turns your spending into an investment workflow.** Scan a receipt, the OCR cascade extracts the total into investable cash, and you can immediately buy or sell real stocks at **live market prices** (FX-adjusted to GBP) - holdings update at weighted-average cost basis, and every order is checked against your receipt-funded balance. Build portfolios tracked with cash-flow-aware TWR, get LSTM-powered 5-day directional forecasts, compare your performance against SPY (tracking error + information ratio), ask a LangGraph agent natural-language questions about your holdings, and **drive all 16 tools through an enterprise-grade MCP server** from Claude Desktop or any MCP client.

Beneath the mobile app: a **Rust/PyO3 features engine** replaces pandas for zero-cost technical indicator computation, a **confidence-gated OCR cascade** escalates from Tesseract regex to Bedrock Vision only when accuracy demands it, a weekly **Airflow MLOps pipeline** retrains the LSTM with statistically-gated champion/challenger promotion and Evidently drift detection, and everything is deployed via **Terraform on AWS ECS Fargate ARM64/Graviton** with GitHub Actions OIDC CI/CD.

## How It Fits Together

The system runs entirely on AWS with a VPC-isolated topology: public subnets contain the Application Load Balancer (WAF-protected), private subnets host ECS Fargate ARM64 tasks, Multi-AZ RDS PostgreSQL, and ElastiCache Redis. The MLOps layer runs on a separate ECS cluster with Airflow orchestration, MLflow tracking on Fargate, and SageMaker as an optional serving backend.

```mermaid
flowchart LR
    subgraph Client["Mobile Client"]
        RN["React Native + Expo<br/>scan · trade · chat"]
    end

    subgraph AWS["AWS eu-west-2"]
        WAF["WAF + ALB<br/>HTTPS · public subnets"]

        subgraph App["ECS Fargate ARM64 · private"]
            API["FastAPI<br/>portfolios · orders · OCR"]
            MCP["MCP server<br/>Streamable HTTP · 16 tools"]
            AGENT["LangGraph agent<br/>ChatBedrockConverse"]
        end

        subgraph Brain["Intelligence"]
            OCR["OCR cascade<br/>Tesseract → Bedrock Vision"]
            RUST["Rust/PyO3 features<br/>13 indicators · 4 derived"]
            LSTM["Global LSTM<br/>5-day forecast"]
        end

        subgraph Data["Data + models"]
            RDS[("RDS PostgreSQL<br/>Multi-AZ")]
            REDIS[("ElastiCache Redis")]
            BEDROCK["Bedrock<br/>Nova Lite Converse"]
            MKT["Market data<br/>yfinance · FX→GBP"]
        end

        subgraph MLOPS["MLOps"]
            AF["Airflow<br/>weekly retrain + drift"]
            MLF["MLflow"]
            CHAMPION[("champion<br/>model.pt")]
            SM["SageMaker<br/>optional serving"]
        end
    end

    RN -->|HTTPS| WAF
    WAF --> API
    WAF --> MCP
    API <-->|receipt| OCR
    API --> RUST --> LSTM
    LSTM -.->|forecast| API
    MCP --> API
    AGENT --> MCP
    AGENT --> BEDROCK
    API -.-> BEDROCK
    API --> RDS
    API --> REDIS
    MKT -->|live prices| API
    MCP --> RDS
    AGENT --> RDS
    AF --> MLF
    AF --> RDS
    AF --> CHAMPION
    API -.-> CHAMPION
    SM --> CHAMPION
```

**End-to-end flow:** a user scans a receipt → the OCR cascade extracts the total (Tesseract → Bedrock Vision fallback) → the receipt funds the portfolio as a cash-flow deposit → they buy or sell real stocks at the live quoted price → the order passes an affordability check against their receipt-funded cash → weighted-average cost basis and transactions update atomically → portfolio analytics compute time-weighted return with explicit cash-flow handling → the LSTM forecasts 5-day direction for each holding → the LangGraph agent answers questions by calling 16 tools via SSE streaming.

## Every Piece, in One Line

| Layer                 | Implementation                                                                                                    | Scale                                                                                                                                                  |
| --------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Frontend**          | React Native (TypeScript 5.9, Expo 54, React 19) with dark mode, biometric auth, real-time portfolio              | 82 test files, 844+ assertions                                                                                                                         |
| **Backend API**       | FastAPI (Python 3.13) - asyncpg, SQLAlchemy 2.0, Pydantic v2, structlog, slowapi rate limiting                    | 74 test files, 1,573 test functions, 90% cov gate                                                                                                      |
| **GraphQL Facade**    | Strawberry read-only `/graphql` + WS subscriptions, codegen-typed RN client                                       | Read facade + 2 subscriptions (`marketQuote`, `portfolioValuation`) over the shared read layer; 60s poller → Redis pub/sub; depth/alias/timeout limits |
| **MCP Server**        | Self-built MCP (Python SDK 1.12, Streamable HTTP, OAuth 2.1 PKCE RS256/JWKS) mounted on FastAPI                   | 16 tools + 2 resources + 1 prompt (single source), 93 tests, RFC 8414/9728/7517/9207, stateless 2026-07-28 (dual-version) + CIMD                       |
| **Rust Acceleration** | PyO3/Maturin native extension replacing pandas-based technical indicators                                         | 13 source modules, 12 exported functions, zero-cost abstractions                                                                                       |
| **ML Model**          | PyTorch Global LSTM (entity embeddings) + 5-seed probability ensemble + Optuna HPO (30 trials, per-epoch pruning) | 17 features, ~100 live tickers × 10yr OHLCV (7,389-ticker/28.2M-row DB)                                                                                |
| **LLM Agent**         | LangGraph ReAct (2-node `StateGraph`, 16 tools) via AWS Bedrock Converse API                                      | SSE streaming, two-tier Redis+RDS persistence                                                                                                          |
| **NLP Pipeline**      | OCR cascade: Tesseract regex → heuristic scoring → Bedrock Vision LLM → fallback                                  | rapidfuzz merchant matching, discrepancy detection, Redis caching                                                                                      |
| **MLOps**             | Airflow weekly retraining, Evidently AI drift detection, statistically-gated champion/challenger promotion        | paired McNemar test on re-scored champion (>2pp + p<0.05), PSI/KS/JSD thresholds, MLflow tracking, S3 delivery                                         |
| **Infrastructure**    | Terraform IaC (≥1.9) on AWS ECS Fargate ARM64/Graviton                                                            | Multi-AZ RDS, ElastiCache Redis 8.8, WAF, Auto Scaling                                                                                                 |
| **CI/CD**             | GitHub Actions OIDC - 9 CI jobs + 8-job, 5-stage deploy pipeline                                                  | Codecov, Checkov, tfsec, Gitleaks, Trivy, hadolint                                                                                                     |

## Why It's Interesting

| What                                          | Why a reviewer should care                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Self-built MCP server, not a wrapper**      | Official Python SDK (≥1.12), Streamable HTTP, OAuth 2.1 PKCE S256, RS256/JWKS with `kid` rotation, RFC 8414/9728 discovery, CIMD dynamic client registration, stateless mode. The 16 tools share one source of truth with the LangGraph agent - no duplication. Verified live: MCP Inspector traces + a working Claude Desktop config.                                                                                                                                                                                                          |
| **Confidence-gated OCR cascade**              | Tesseract regex → heuristic scoring → Bedrock Vision LLM _only when confidence drops below 0.7_; rapidfuzz merchant matching (≥80), Redis 24h cache. The interesting decision is economic: don't spend LLM budget on receipts Tesseract already read correctly.                                                                                                                                                                                                                                                                                 |
| **Weekly champion/challenger gate**           | Airflow (Monday 06:00 UTC): Rust feature engine → Optuna HPO (30 trials, per-epoch pruning) → promote the challenger (a 5-seed probability ensemble) only if directional accuracy improves > 2 percentage points **and** the gain is statistically significant — the champion is re-scored on the challenger's exact test set and compared via an exact two-sided McNemar test (paired statistics, `ml/promotion_stats.py`) → Evidently PSI/KS/JSD drift reports to S3. The full retrain loop is automated - not a notebook, not a Lambda cron. |
| **Graviton economics**                        | ARM64 ECS Fargate (ADR-009): 20–30% cost savings at equal performance (estimated from x86→ARM64 pricing comparison); multi-stage builds bring the backend image to ~450MB (measured at build time) vs ~1.2GB naive; QEMU cross-build for the Rust wheel in CI; **$100/month AWS Budget hard cap** with anomaly detection.                                                                                                                                                                                                                       |
| **Read-only GraphQL facade, not a migration** | Strawberry `/graphql` over a shared read layer extracted verbatim from REST routers; batch preloads kill N+1 (asserted once-per-query); one `portfolioValuation` subscription computes FX-correct totals server-side (the client-side merge math is gone); depth/alias/timeout limits bound request cost — REST write/OCR/upload paths untouched.                                                                                                                                                                                               |

## Why GraphQL + REST here?

> Retrofitted a read-only GraphQL layer onto a 70+ endpoint FastAPI REST API: schema-first Strawberry design; batch dataloaders eliminating N+1; JWT resolver-level authz; graphql-codegen typed RN client. PortfolioDetail reads one typed query + a quote stream replacing a 30s blind poll (graphql-ws over RN WebSocket; one shared 60s poller + Redis pub/sub feeds N viewers; ~15-min-delayed data framed as near-real-time).

One typed read graph for the RN app (schema committed at `schema.graphql`, types generated, no live introspection); REST stays the command facade — writes, OCR, uploads, and every other screen are unchanged. Yahoo data is ~15-min delayed and polled every 60s: the stream is **near-real-time, never "live"**. Schema sync rule: any `src/graphql/schema.py` change → regenerate + recommit `schema.graphql` (drift check in [deep dives](docs/deep-dives.md#graphql-read-facade)).

## Key Metrics

| Metric              | Value                                                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| REST API            | 70+ REST endpoints across 15 routers, plus the mounted MCP/OAuth/JWKS surface                                                                            |
| GraphQL facade      | Query (portfolios, portfolio, market_quote) + market_quote & portfolioValuation subscriptions · committed schema.graphql + pinned codegen + drift guards |
| Backend tests       | **74 files · 1,573 functions** (93 MCP, 29 GraphQL) - pytest + pytest-asyncio + xdist, 90% line-coverage gate                                            |
| Frontend tests      | **87 files · 877+ tests** - branches≥75%, functions≥80%, lines≥90%                                                                                       |
| MCP server          | 16 tools + 2 resources + 1 prompt · OAuth 2.1 PKCE S256 · RS256/JWKS · 93 tests                                                                          |
| ML model            | Global LSTM: 2 layers (hidden=112, dropout=0.45), 17 features, 5-seed prob ensemble, 30 Optuna trials (per-epoch pruning)                                |
| Model performance   | Directional accuracy **53.17%** vs 50% directional chance · +2.3pp over HGB baseline · real-return long-only Sharpe **~2.9 @ 10bps**                     |
| Portfolio analytics | Cash-flow-aware TWR; tracking error + information ratio vs SPY                                                                                           |
| Infrastructure      | Terraform: 14 modules / 164 resources · 7 Docker services · ECS Fargate ARM64 on Graviton                                                                |
| CI/CD               | 9 parallel CI jobs · 8-job, 5-stage deploy · Checkov + tfsec + Gitleaks + Trivy + hadolint + weekly CodeQL                                               |
| Security            | OIDC (zero long-lived AWS creds) · WAF + OWASP CRS · three-tier security groups · pip-audit / npm-audit / cargo-audit                                    |
| Documentation       | 11 ADRs · MCP guide + live evidence · 21 demo assets (7 PNG, 2 GIF, 12 MP4)                                                                              |

## Demos

### Mobile App - Core User Flows

**Main Demo** - two receipts through the OCR cascade, totals extracted, merchant matched via rapidfuzz:
<video src="https://github.com/user-attachments/assets/2d626dd7-2a60-479e-9e74-e6bbc3d71da2" controls preload="metadata" width="300"></video>

**Portfolio Screens** - holdings, sector exposure, performance vs SPY, cash-flow-aware TWR:
<video src="https://github.com/user-attachments/assets/6f8ac564-21be-4965-847d-4dc83065ac54" controls preload="metadata" width="300"></video>

**Auth Flow** - signup → login → biometric prompt → dark mode:
<video src="https://github.com/user-attachments/assets/a0408e1d-283f-44b6-aa12-8e3a1089d18c" controls preload="metadata" width="300"></video>

**Home Screens** - portfolio summary cards, recent transactions, spending analysis, LSTM forecast chips:
<video src="https://github.com/user-attachments/assets/d2f2d4f8-ae43-4b96-8a96-f5733e443ea1" controls preload="metadata" width="300"></video>

**Auto-lock** - biometric re-authentication to resume:
<video src="https://github.com/user-attachments/assets/35854565-dea4-475b-b098-7d00b2e1d351" controls preload="metadata" width="300"></video>

### AI Agent & MLOps

**Agent Interaction** - natural-language query → 16 tools → SSE streaming:
<video src="https://github.com/user-attachments/assets/09724723-ff82-45ec-8b6e-3e8ce4541fe4" controls preload="metadata" width="300"></video>

**Agent Eval in CI** - correctness judged by GLM-4.7-Flash, LangSmith tracing at 10% sample rate:
<video src="assets/demos/agent_eval_GHactions.mp4" controls preload="metadata" width="700"></video>

**LangSmith UI** - traces, runs, evaluation results:
<video src="https://github.com/user-attachments/assets/6a49b8bf-f3a3-43e9-af9e-7f487298319a" controls preload="metadata" width="700"></video>

**Airflow DAG** - weekly retraining → Rust feature engine → Optuna HPO → champion/challenger → Evidently drift:
![Airflow DAG](assets/demos/airflow_dag_weekly_retraining-graph.png)

**MLflow Training** - experiments with hyperparameters, loss curves, registered artifacts:
<video src="assets/demos/mlflow.mp4" controls preload="metadata" width="700"></video>

### Infrastructure & CI/CD

**9 Parallel CI Jobs** -
<video src="assets/demos/ci_GHactions.mp4" controls preload="metadata" width="700"></video>

**8-Job, 5-Stage Deploy** -
<video src="assets/demos/deploy_GHactions.mp4" controls preload="metadata" width="700"></video>

**AWS Infra Walkthrough** -
<video src="https://github.com/user-attachments/assets/e750980b-d7c9-4a75-bee4-59627b0568e2" controls preload="metadata" width="700"></video>

### MCP Server - Inspector & Claude Desktop

**MCP carousel** - tools/list (16 canonical tools, JWT-injected context) → tools/call (`AAPL` → 225.84 USD) → OAuth 401 + RFC 9728 `resource_metadata` → JWKS `RS256` (kid: stocklens-mcp-1):
![MCP Server - 16 tools, live call, OAuth gating, JWKS](assets/demos/mcp.gif)

**Claude Desktop** - `npx mcp-remote http://localhost:8000/mcp --oauth` (full config in Quick Start). Trace evidence: `docs/mcp-evidence/inspector.log` and `docs/mcp.md`.

### Tests

**Tests** - backend 1,573 passing (90% line gate) → frontend 844+ assertions (3 coverage gates) - 2,417 automated checks:
![Backend + Frontend test suites](assets/demos/tests.gif)

## Trade-offs That Mattered

Every non-trivial design choice is recorded as an Architecture Decision Record (ADR). The ones that shaped StockLens:

| Decision                                              | Alternatives Considered                       | Why We Chose This                                                                                                                                                                  |
| ----------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Synchronous yfinance** (ADR-001)                    | Async yfinance SDK, direct API calls          | yfinance async client is incomplete; `run_in_executor` thread pool + `tenacity` retries gives async benefits without SDK limitations                                               |
| **Explicit cash_flows table** (ADR-002)               | Generic ledger, simple-Dietz approximation    | Unambiguous TWR computation; dated+typed rows make cash-flow handling provably correct vs. ledger ambiguity                                                                        |
| **Hybrid cache** (ADR-003)                            | All-Redis, all-PostgreSQL, no cache           | OHLCV is large/immutable → indexed PG table; quotes are small/volatile → Redis with short TTL; avoids memory pressure on Redis                                                     |
| **Separate market + performance** (ADR-004)           | Monolithic combined module                    | Clean isolation: yfinance wrapping (thread-pool, rate-limited) doesn't taint the pure TWR/benchmark logic                                                                          |
| **Grilling session notes** (ADR-005)                  | Unreviewed Phase 2 concepts                   | Stress-tested Phase 2 domain concepts and architecture before planning; surfaced edge cases (e.g. zero-cost-basis TWR) and recorded accepted limitations                           |
| **Champion model via EFS** (ADR-006)                  | Only S3, only SageMaker                       | EFS mount = zero-copy inference on Fargate; S3 for durable storage + CloudFront delivery; SageMaker as optional serving backend                                                    |
| **Bedrock SigV4 only** (ADR-007)                      | Separate API key auth                         | Bedrock uses AWS SigV4 natively; phantom `BEDROCK_API_KEY` would be unused and a security concern                                                                                  |
| **Terraform remote state S3+DDB** (ADR-008)           | Local state, Terraform Cloud, Consul          | S3 + DynamoDB = free, auditable, no vendor lock; `use_lockfile` enables collaborative apply safety                                                                                 |
| **ARM64/Graviton** (ADR-009)                          | x86_64 Fargate, EC2, Lambda                   | ARM64 = 20-30% cost savings at same perf (estimated from x86→ARM64 pricing); Fargate removes EC2 management; QEMU cross-build in CI for Rust wheel                                 |
| **LangGraph manual StateGraph**                       | `create_react_agent` convenience wrapper      | Explicit control over agentic loop; manual history management enables two-tier Redis+RDS persistence                                                                               |
| **GraphQL read facade** (ADR-010)                     | Full migration, per-screen BFF                | Retrofit over a shared read layer: REST behavior byte-identical, one screen proves the pattern; subscriptions reuse the quote cache via Redis pub/sub                              |
| **Server-side valuation + guarded codegen** (ADR-011) | Client-side per-tick merge; unguarded codegen | FX-correct valuation computed once per portfolio with the shared math; schema→types chain guarded in tests + CI; depth/alias/timeout limits bound request cost                     |
| **Focal loss for classification**                     | Cross-entropy, weighted CE                    | Focal loss (γ=1.19, tuned via Optuna; pt computed from unweighted CE so class weights don't skew the focal factor) emphasizes hard misclassifications in imbalanced market regimes |
| **Evidently for drift**                               | whylogs, Alibi Detect, custom                 | Evidently's PSI/KS/JSD suite covers distribution, feature, and model drift in one library; lightweight, Airflow-native                                                             |

All 11 ADRs with full rationale: [docs/adr/](docs/adr/).

## Deep Dives

The full technical detail - MCP server internals, LangGraph agent, LSTM, OCR cascade, Rust engine, portfolio analytics, MLOps, testing tiers, infrastructure, CI/CD, security model, and project structure - lives in **[docs/deep-dives.md](docs/deep-dives.md)**.

## Quick Start

### Prerequisites

- **Docker** + Docker Compose · **Python 3.13** · **Node.js 20+** (frontend)
- **AWS CLI** + **Terraform ≥1.9** (AWS deploy only)

### Local Development

```bash
git clone https://github.com/AhmedIkram05/StockLens.git
cd StockLens
cp backend/.env.example backend/.env        # fill in the required keys

docker compose up -d                        # PostgreSQL, Redis, MLflow, backend

npm install
npx expo start                              # or: npx expo start --ios / --android
```

Backend API: `http://localhost:8000` (docs at `/docs`) · MLflow: `http://localhost:5001` · PostgreSQL: `localhost:5434` · Redis: `localhost:6379`

### Tests

```bash
make verify                                           # ruff, format, terraform fmt, tsc, eslint
cd backend && uv run pytest -n auto --cov=src          # 74 files · 1,573 tests, 90% line gate
cd frontend && npm test -- --watchAll=false --coverage  # 82 files · 844+ assertions, 3 coverage gates
cd backend/ml/features-engine && cargo test && cargo clippy -- -D warnings
npx expo install --check                               # SDK 54 dependency matrix
shellcheck terraform/scripts/*.sh airflow/scripts/*.sh backend/ml/build-and-push.sh
```

### MCP - try it yourself (Inspector + Claude Desktop)

```bash
docker compose up -d                          # MCP is mounted on the same FastAPI at /mcp

npx @modelcontextprotocol/inspector
# Transport = Streamable HTTP, URL = http://localhost:8000/mcp
# OAuth auto-discovery (RFC 8414) → authorize with your user (PKCE) →
# tools/list shows 16 tools, tools/call get_market_quote {ticker:"AAPL"} → live quote
```

Claude Desktop (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "stocklens": {
      "command": "npx",
      "args": ["mcp-remote", "http://localhost:8000/mcp", "--oauth"]
    }
  }
}
```

Evidence after verification: `docs/mcp.md`, `docs/mcp-evidence/inspector.log`, `assets/demos/mcp.gif`.

### AWS Deployment

```bash
cd terraform
terraform init && terraform plan -var-file=dev.tfvars.json && terraform apply -var-file=dev.tfvars.json
# or: push to main → GitHub Actions OIDC → 8-job, 5-stage deploy (no AWS keys in GitHub)
```

## Documentation

- [Architecture Decision Records](docs/adr/) - all 9 trade-off write-ups
- [MCP server guide](docs/mcp.md) - Streamable HTTP, OAuth 2.1 PKCE, Inspector & Claude Desktop verification
- [MCP live evidence](docs/mcp-evidence/) - Inspector traces
- [Deep dives](docs/deep-dives.md) - everything cut from this README, in full

## About This Project

A personal project by **Ahmed Ikram**, designed and built end-to-end - from the OCR cascade and Rust features engine, through the LSTM and MCP layers, to the Terraform estate.

## Related Projects

- [**LAAD**](https://github.com/AhmedIkram05/laad) - ATM log aggregation & diagnostics: Kafka streaming, 3-layer ML anomaly detection, agentic RAG assistant on AWS ECS Fargate
- [**DevSync**](https://github.com/AhmedIkram05/DevSync) - full-stack project tracker with real-time collaboration and GitHub OAuth integration
- [**W3C ETL Pipeline**](https://github.com/AhmedIkram05/W3C-ETL-Pipeline) - serverless Azure ETL: W3C web logs through Databricks DLT → dbt → Power BI
