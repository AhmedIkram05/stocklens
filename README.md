# StockLens

> I built StockLens to turn a photographed receipt into investable cash, a tracked portfolio, and a forecast I can query in plain English. I put the ML loop first. A weekly Airflow pipeline retrains a GlobalLSTM. It re-scores the champion on the challenger's test set. It promotes the challenger only when directional accuracy improves by more than 2pp with an exact McNemar p below 0.05. The recorded directional accuracy is **53.17%** over 2,221 test windows (transcribed from the project log, caveat in Key Metrics). I exposed the same agent tools through a hand-built MCP server: **16** tools in one registry. This repo has **1,844** backend tests collected and a **41**-question golden dataset for agent scoring. The receipt app is the artefact that proves the loop end to end.

<p align="center">
<a href="https://pytorch.org/"><img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&labelColor=000000&logo=pytorch"></a>
<a href="https://www.langchain.com/langgraph"><img src="https://img.shields.io/badge/LangGraph-7C3AED?style=for-the-badge&labelColor=000000"></a>
<a href="https://www.langchain.com/"><img src="https://img.shields.io/badge/LangChain-1C3C3C?style=for-the-badge&labelColor=000000"></a>
<a href="https://modelcontextprotocol.io/"><img src="https://img.shields.io/badge/MCP-7C3AED?style=for-the-badge&labelColor=000000&logo=modelcontextprotocol"></a>
<a href="https://aws.amazon.com/bedrock/"><img src="https://img.shields.io/badge/Amazon_Bedrock-FF9900?style=for-the-badge&labelColor=000000&logo=amazonbedrock"></a>
<a href="https://mlflow.org/"><img src="https://img.shields.io/badge/MLflow-0194E2?style=for-the-badge&labelColor=000000&logo=mlflow"></a>
<a href="https://optuna.org/"><img src="https://img.shields.io/badge/Optuna-811387?style=for-the-badge&labelColor=000000&logo=optuna"></a>
<a href="https://scikit-learn.org/"><img src="https://img.shields.io/badge/Scikit--learn-F7931E?style=for-the-badge&labelColor=000000&logo=scikit-learn"></a>
<a href="https://www.langchain.com/langsmith"><img src="https://img.shields.io/badge/LangSmith-0C0C0C?style=for-the-badge&labelColor=000000&logo=langsmith"></a>
<a href="https://www.python.org/"><img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&labelColor=000000&logo=python"></a>
<a href="https://pandas.pydata.org/"><img src="https://img.shields.io/badge/Pandas-150458?style=for-the-badge&labelColor=000000&logo=pandas"></a>
<a href="https://numpy.org/"><img src="https://img.shields.io/badge/NumPy-013243?style=for-the-badge&labelColor=000000&logo=numpy"></a>
<a href="https://airflow.apache.org/"><img src="https://img.shields.io/badge/Apache_Airflow-017CEE?style=for-the-badge&labelColor=000000&logo=apache-airflow"></a>
<a href="https://www.evidentlyai.com/"><img src="https://img.shields.io/badge/Evidently-FF6B6B?style=for-the-badge&labelColor=000000"></a>
<a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&labelColor=000000&logo=postgresql"></a>
<a href="https://redis.io/"><img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&labelColor=000000&logo=redis"></a>
<a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&labelColor=000000&logo=fastapi"></a>
<a href="https://graphql.org/"><img src="https://img.shields.io/badge/GraphQL-E10098?style=for-the-badge&labelColor=000000&logo=graphql"></a>
<a href="https://reactnative.dev/"><img src="https://img.shields.io/badge/React_Native-61DAFB?style=for-the-badge&labelColor=000000&logo=react"></a>
<a href="https://expo.dev/"><img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&labelColor=000000&logo=expo"></a>
<a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&labelColor=000000&logo=typescript"></a>
<a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-000000?style=for-the-badge&labelColor=000000&logo=rust"></a>
<a href="https://aws.amazon.com/"><img src="https://img.shields.io/badge/AWS-232F3E?style=for-the-badge&labelColor=000000&logo=amazonaws"></a>
<a href="https://aws.amazon.com/sagemaker/"><img src="https://img.shields.io/badge/SageMaker-FF9900?style=for-the-badge&labelColor=000000&logo=amazonsagemaker"></a>
<a href="https://www.terraform.io/"><img src="https://img.shields.io/badge/Terraform-7B42BC?style=for-the-badge&labelColor=000000&logo=terraform"></a>
<a href="https://www.docker.com/"><img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&labelColor=000000&logo=docker"></a>
<a href="https://github.com/features/actions"><img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&labelColor=000000&logo=githubactions"></a>
<a href="https://jestjs.io/"><img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&labelColor=000000&logo=jest"></a>
<a href="https://docs.pytest.org/"><img src="https://img.shields.io/badge/Pytest-0A9EDC?style=for-the-badge&labelColor=000000&logo=pytest"></a>
</p>

<p align="center">
  <a href="https://github.com/AhmedIkram05/stocklens/actions/workflows/ci.yml"><img src="https://github.com/AhmedIkram05/stocklens/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/AhmedIkram05/stocklens/actions/workflows/codeql.yml"><img src="https://github.com/AhmedIkram05/stocklens/actions/workflows/codeql.yml/badge.svg" alt="CodeQL"></a>
  <a href="https://github.com/AhmedIkram05/stocklens/actions/workflows/deploy.yml"><img src="https://github.com/AhmedIkram05/stocklens/actions/workflows/deploy.yml/badge.svg" alt="Deploy"></a>
  <a href="https://github.com/AhmedIkram05/stocklens/actions/workflows/eval.yml"><img src="https://github.com/AhmedIkram05/stocklens/actions/workflows/eval.yml/badge.svg" alt="Agent Eval"></a>
  <a href="https://codecov.io/gh/AhmedIkram05/stocklens"><img src="https://codecov.io/gh/AhmedIkram05/stocklens/branch/main/graph/badge.svg" alt="Codecov"></a>
</p>

<p align="center">
<table>
<tr>
<td><video src="https://github.com/user-attachments/assets/2d626dd7-2a60-479e-9e74-e6bbc3d71da2" controls preload="metadata" width="320"></video></td>
<td><video src="https://github.com/user-attachments/assets/09724723-ff82-45ec-8b6e-3e8ce4541fe4" controls preload="metadata" width="320"></video></td>
</tr>
</table>
<em>Recorded Aug 2026. Left: scanning two receipts funds the portfolio. Right: I ask the agent a question in plain English and it answers from live portfolio tools.</em>
</p>
> Status: StockLens is no longer live online. I tore down the AWS estate. I also switched the deploy and eval pipelines off while the OIDC deploy role is repaired. Every figure and capture below is a dated receipt from the recorded runs. The code, tests and Terraform in this repo are current. docs/deep-dives.md is the full record.
<details>
<summary>Contents</summary>

- [Architecture Overview](#architecture-overview)
- [Engineering Highlights](#engineering-highlights)
- [Key Metrics at a Glance](#key-metrics-at-a-glance)
- [Proof and Demos](#proof-and-demos)
- [Component Deep Dives](#component-deep-dives)
- [Design Decisions (ADRs)](#design-decisions-adrs)
- [Testing](#testing)
- [Infrastructure (Terraform)](#infrastructure-terraform)
- [CI/CD Pipeline](#cicd-pipeline)
- [Security Model](#security-model)
- [Getting Started](#getting-started)
- [Documentation](#documentation)
- [Related Projects](#related-projects)
- [About This Project](#about-this-project)

</details>

---

## Architecture Overview

I run one FastAPI backend behind an ALB. It serves the mobile REST API. I mounted a hand-built MCP server over JSON-RPC on the same app. I also run a LangGraph agent that calls the same 16 tools. A Strawberry GraphQL layer reads through a shared read layer. REST keeps every write path. At runtime I query with raw asyncpg. I use SQLAlchemy Core only to autogenerate Alembic migrations.

```mermaid
flowchart LR
    subgraph Client["Mobile client<br/>React Native, Expo SDK 54"]
        RN["Scan receipt<br/>Trade, track, chat"]
    end
    subgraph AWS["AWS eu-west-2"]
        ALB["ALB<br/>WAF in front"]
        subgraph App["ECS Fargate, ARM64"]
            API["FastAPI<br/>71 routes, 13 router files"]
            MCP["Hand-built MCP<br/>16 tools, 2 resources, 1 prompt"]
            AGENT["LangGraph agent<br/>2 nodes, Bedrock Converse"]
            GQL["GraphQL read facade<br/>3 queries, 2 subscriptions"]
            POLL["60s quote poller<br/>Redis pub/sub"]
        end
        subgraph Intel["Intelligence"]
            OCR["OCR cascade<br/>Tesseract, then Bedrock vision"]
            RUST["Rust PyO3 engine<br/>13 selected features"]
            LSTM["GlobalLSTM<br/>30 day window, 5 day horizon"]
        end
        subgraph Data["Data"]
            RDS[("PostgreSQL<br/>raw asyncpg at runtime")]
            REDIS[("Redis<br/>cache, sessions, pub/sub")]
        end
        subgraph MLOps["MLOps"]
            AF["Airflow, weekly<br/>retrain, drift, cleanup"]
            MLF["MLflow<br/>run tracking"]
            CHAMP[("Champion model.pt<br/>S3 bootstrap")]
            SM["SageMaker endpoint<br/>gated off by default"]
        end
    end
    RN -->|"HTTPS"| ALB
    ALB --> API
    ALB --> MCP
    AGENT --> MCP
    API --> OCR
    API --> RUST --> LSTM
    LSTM -.->|"forecast"| API
    GQL --> API
    POLL --> REDIS
    GQL --> REDIS
    API --> RDS
    API --> REDIS
    AF --> MLF
    AF --> RDS
    AF --> CHAMP
    API -.-> CHAMP
```

I can trace the loop in one sitting. A scan extracts a total. That total becomes cash. An order checks the cash balance before it fills. Holdings update at weighted average cost. The agent then answers questions over those same holdings. It uses the tool registry the MCP server also reads.

---

## Engineering Highlights

| Area                | Decision                                                                                                                                        | Why                                                                                                                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Market data calls   | I wrap synchronous yfinance calls in a thread executor with retries                                                                             | The async client is incomplete. The executor gives me bounded concurrency without blocking the event loop, and I keep the retry policy in one place.                                         |
| Rust feature engine | I pruned the six V2 features (Bollinger, ATR, OBV, Williams, ROC amongst them) after measuring them                                             | They hurt validation accuracy in the rebuild, so the model keeps 13 Rust features plus four Python derived features. Deleting features I measured as harmful mattered more than adding them. |
| Receipt OCR         | Tesseract with regex first, per-field confidence gates, then Bedrock vision per field, then arithmetic reconciliation within plus or minus 0.05 | Most receipts never reach a paid vision call. I merge per field, reconcile the total against line items, and cache the LLM result for 24 hours by a hash of the OCR text.                    |
| MCP server          | I hand-built the MCP JSON-RPC layer over FastAPI, with no MCP SDK dependency                                                                    | One registry in backend/src/agent/tools.py serves both the LangGraph agent and the MCP adapter. I changed tool behaviour once, in one file, and both surfaces moved.                         |
| Agent history       | Redis holds the hot session (TTL 7 days), Postgres holds the cold copy, and I summarise past 20 turns                                           | The 300K context model gets a short summary plus recent turns. I stopped paying to resend full transcripts on every message.                                                                 |
| GraphQL facade      | Read-only Strawberry schema over a shared read layer, with schema drift enforced in CI                                                          | I left REST writes untouched. If schema.graphql and the generated client move apart, a drift check fails the build. The facade cannot drift silently.                                        |
| Model promotion     | I re-score the champion on the challenger's exact test set and require more than 2pp plus an exact McNemar p below 0.05                         | Paired windows remove the noise an unpaired delta promotes. My first implementation compared unpaired numbers. The audit caught it and I replaced it.                                        |
| Caching             | Postgres for OHLCV, Redis TTLs by volatility: quote 60s, FX 3600s, prediction 6h, LLM extraction 24h, agent session 7d                          | Immutable bars are large and belong in Postgres. Small, fast changing values get short TTLs rather than one cache policy for everything.                                                     |
| Compute platform    | ECS Fargate on ARM64 throughout                                                                                                                 | The Terraform defaults are the configuration fact that matters: 256 CPU units, 512 MiB, desired 2, autoscaling 2 to 6 at 70% CPU. I make no measured savings claim from it.                  |
| Remote state        | S3 backend with the native lockfile, bucket stocklens-tfstate in eu-west-2                                                                      | One conditional write gives me locking without a second service to bootstrap or secure.                                                                                                      |
| ARM64 builds        | QEMU cross-builds for the Rust wheel in CI                                                                                                      | The wheel builds on x86 runners and lands in ARM64 images. I treat this as build configuration, with no measured cost saving attached.                                                       |

---

## Key Metrics at a Glance

I recounted these figures on 2026-12-10 unless the row says recorded. They are dated receipts from those runs. I make no live claim for them.

| Metric                                                                                          | Value (recorded)                              |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Directional accuracy, GlobalLSTM test windows n=2,221, from backend/ml/metrics.json             | **53.17%** vs HistGradientBoosting **50.83%** |
| Three class accuracy, same recorded evaluation                                                  | **3.5%** approx, abstention dominated         |
| Backend tests collected, 2026-12-10 recount, 92 test files recursive                            | **1,844**                                     |
| MCP tests collected across 5 test_mcp files                                                     | **165**                                       |
| GraphQL tests across 4 files                                                                    | **61**                                        |
| Frontend Jest test files, jest listTests, 2026-12-10                                            | **82**                                        |
| Rust unit tests, cargo test sources                                                             | **25**                                        |
| REST routes counted: 68 router decorators plus 3 app level health routes                        | **71**                                        |
| Agent tools in the single registry, plus 2 resources and 1 prompt on MCP                        | **16**                                        |
| Agent evaluation golden dataset questions                                                       | **41**                                        |
| Terraform: .tf files, resource blocks, modules                                                  | **46**, **184**, **14**                       |
| Training universe after the 90 day recency filter, recorded in metrics.json                     | **102** tickers                               |
| Historical Kaggle ingest figure recorded in metrics.json, not reproducible from backend scripts | **7,389** tickers, 28.2M rows                 |
| Champion artefact committed in this repo on disk                                                | **1** model.pt at 426K, no seed siblings      |

Accuracy caveat: I transcribed the 53.17% figure from the project engineering log into backend/ml/metrics.json. That file labels it TRANSCRIBED NOT REGENERATED. The measurement date is unknown. I did not regenerate it from a committed run. The original MLflow run and seed files were never committed. Three class accuracy sits near 3.5% because at margin 0 the model almost never predicts FLAT, so it misses most of the roughly 73% of windows whose true label is FLAT. Evaluation used a single chronological split (70/15/15 with a 10 day embargo); Optuna selected hyperparameters on validation, not test (backend/ml/hpo.py), but one split still leaves the headline resting on a single test period. Test terminal frames in Proof and Demos are older recorded runs. They describe those frames only.

---

## Proof and Demos

I captured these from the recorded runs. Each one is a dated receipt. None claims a live system today.

### Mobile app

I start where a user starts. Scanning two receipts funds the portfolio. You can see that scan in the left hand clip at the top of this page. Early on, I decided to validate every order against the cash balance funded by that receipt, in GBP after FX conversion.

Holdings update at weighted average cost basis. I compute sector exposure and performance against SPY server side, on the same screens.

<p align="center"><video src="https://github.com/user-attachments/assets/6f8ac564-21be-4965-847d-4dc83065ac54" controls preload="metadata" width="320"></video><br/><em>Recorded run: portfolio screens with holdings and exposure.</em></p>

I use a secure store with a single in-flight refresh deduped across screens. I did the biometric unlock and dark mode in the same identity work. I did not add them later as a settings toggle.

<p align="center"><video src="https://github.com/user-attachments/assets/a0408e1d-283f-44b6-aa12-8e3a1089d18c" controls preload="metadata" width="320"></video><br/><em>Recorded run: signup, login, biometric unlock and dark mode.</em></p>

For valuation, the home screen reads from the GraphQL facade. Writes stay on REST. You can see the split here. Totals are computed server side. There is no client side merge arithmetic.

<p align="center"><video src="https://github.com/user-attachments/assets/d2f2d4f8-ae43-4b96-8a96-f5733e443ea1" controls preload="metadata" width="320"></video><br/><em>Recorded run: summary screen and populated home screens.</em></p>

Backgrounding the app locks it after 5 seconds. Credentials stay on the device only, in SecureStore. To resume, the user must reauthenticate biometrically.

<p align="center"><video src="https://github.com/user-attachments/assets/35854565-dea4-475b-b098-7d00b2e1d351" controls preload="metadata" width="320"></video><br/><em>Recorded run: auto-lock on background, biometric reauthentication to resume.</em></p>

### AI agent and MCP

The agent streams answers over SSE. It calls the registry through a two node LangGraph graph (agent plus ToolNode) on Bedrock Converse, model amazon.nova-lite-v1:0 in eu-west-2. I chose zai.glm-4.7-flash as the judge on cost. I name it plainly here. It scores a 41 question golden dataset. The clip at the top right of this page shows a natural language question, the tool calls behind it, and the streamed answer.

Below, the MCP Inspector carousel shows the same registry from the other side. You see tools/list, tools/call, OAuth and JWKS frames. One recorded carousel, kept here in the MCP section.

<p align="center"><img src="assets/demos/mcp.gif" alt="MCP Inspector carousel" width="760"/><br/><em>Recorded Aug 2026: MCP Inspector carousel, 4 frames, illustrative recording with corrected footer counts.</em></p>

I left LangSmith tracing on by default. There is no tracing sample rate in the code, so traces are not sampled down; the 10% rate is AGENT_EVAL_SAMPLE_RATE, which samples finished responses for eval feedback, a separate gate. The traces and eval results below come from that setup.

<p align="center"><video src="https://github.com/user-attachments/assets/6a49b8bf-f3a3-43e9-af9e-7f487298319a" controls preload="metadata" width="760"></video><br/><em>Recorded run: LangSmith traces and evaluation results for agent conversations.</em></p>

### MLflow, Airflow and AWS

I tracked every training run locally in MLflow, on port 5001 with a sqlite backend. In production, the Terraform variable defaults to the same v3.18.0 image.

<p align="center"><video src="https://raw.githubusercontent.com/AhmedIkram05/stocklens/main/assets/demos/mlflow.mp4" controls preload="metadata" width="760"></video><br/><em>Recorded run: MLflow hyperparameters, loss curves and registered artefacts.</em></p>

One DAG carries the weekly loop (5 numbered stages plus a skip_retraining EmptyOperator sink on the no-new-data branch). It ingests the training universe. It branches on 14 day staleness. It trains a challenger on GPU. It runs drift detection (PSI, KS, JS plus Evidently to S3). Then it cleans up prediction_log over 90 days and drift_metrics over 365 days. prediction_log is not partitioned.

<p align="center"><img src="assets/demos/airflow_dag_weekly_retraining-graph.png" alt="Airflow DAG graph" width="760"/><br/><em>Recorded Aug 2026: DAG graph is an older revision (it shows detect_new_champion / capture_reference_distribution / skip_reference_capture and predates ingest_training_universe); do not read current task wiring from this frame. Current DAG: 5 numbered stages plus the skip_retraining EmptyOperator sink (6 operators).</em></p>

Below is an older recorded run of the estate walkthrough. The Terraform in this repo is current. I tore down the estate it describes.

<p align="center"><video src="https://github.com/user-attachments/assets/e750980b-d7c9-4a75-bee4-59627b0568e2" controls preload="metadata" width="760"></video><br/><em>Recorded Aug 2026: AWS estate walkthrough, VPC, ECS Fargate ARM64, Multi-AZ RDS, ElastiCache, WAF.</em></p>

### CI/CD and tests

CI runs 10 jobs in parallel. I recorded the capture below. The job count matches the CI/CD Pipeline table.

<p align="center"><video src="https://raw.githubusercontent.com/AhmedIkram05/stocklens/main/assets/demos/ci_GHactions.mp4" controls preload="metadata" width="760"></video><br/><em>Recorded run: CI workflow, 10 jobs, lint, typecheck, test, security, rust, python, airflow, docker, iac, secrets.</em></p>

I recorded these deploy captures when the pipeline was switched on. Today both deploy and eval are switched off while I repair the OIDC role.

<p align="center"><video src="https://raw.githubusercontent.com/AhmedIkram05/stocklens/main/assets/demos/deploy_GHactions.mp4" controls preload="metadata" width="760"></video><br/><em>Recorded run: deploy pipeline, build, scan, plan, approval, apply.</em></p>

I treat agent evaluation as a signal. I path filtered it to the agent code. It scores correctness and relevance with the judge named above. It blocks no merge.

<p align="center"><video src="https://raw.githubusercontent.com/AhmedIkram05/stocklens/main/assets/demos/agent_eval_GHactions.mp4" controls preload="metadata" width="760"></video><br/><em>Recorded run: agent evaluation workflow against the golden dataset.</em></p>

I left the test frame as it recorded itself. Frame 1 is a terminal crop from a recorded run showing 1,584 passed. Frame 2 shows the frontend run at 82 suites and 844 tests in frame. For collected counts today, see the tables above. Later runs collected more.

<p align="center"><img src="assets/demos/tests.gif" alt="Test suites" width="760"/><br/><em>Recorded runs: backend terminal crop (frame 1) and frontend suites (frame 2).</em></p>

---

## Component Deep Dives

I keep the full record in [docs/deep-dives.md](docs/deep-dives.md). It covers the MCP server, the LangGraph agent, the LSTM, the NLP OCR cascade, the Rust engine, portfolio and currency handling, drift detection, the GraphQL facade, MLOps, testing, infrastructure, CI/CD, security, known gaps and project structure. This README is the short version.

One gap I state openly: the OHLCV upsert disagrees with itself across files. The seed script uses ON CONFLICT DO UPDATE, while the DAG docstring describes DO NOTHING. The deep dive records both. I also record two limits there: GraphQL streaming delivers at most once per 60s tick with no per-client backpressure, and prediction logging is fire-and-forget, so a dropped write stays dropped.

---

## Design Decisions (ADRs)

| Decision                                                                                             | Alternative considered              | Why this                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [ADR-001](docs/adr/001-synchronous-yfinance-wrapping.md): sync yfinance in a thread pool             | Async client                        | The async client is incomplete. A bounded executor plus retries gives me the concurrency I need.                                              |
| [ADR-002](docs/adr/002-twr-cash-flow-simplification.md): TWR over cash flows                         | Transaction inferred flows          | Note: the ADR-002 body is superseded. Explicit cash_flows shipped, so TWR uses real deposits and withdrawals.                                 |
| [ADR-003](docs/adr/003-hybrid-cache-strategy.md): hybrid cache                                       | All Redis, all Postgres             | OHLCV is large and immutable, so Postgres. Quotes are small and volatile, so Redis with short TTLs.                                           |
| [ADR-004](docs/adr/004-separate-market-and-performance-modules.md): market and performance split     | One analytics module                | Market data fetching and portfolio performance math change for different reasons. Separate modules let me test each side alone.               |
| [ADR-006](docs/adr/006-champion-model-delivery.md): champion S3 bootstrap                            | MLflow runtime load, SageMaker only | Training publishes the champion to S3. The container downloads it at startup. Serving loads a local file. I kept MLflow as a train time tool. |
| [ADR-007](docs/adr/007-bedrock-secret-removal.md): remove the phantom Bedrock key                    | Keep a static key                   | Bedrock reads IAM roles. Removing a key nobody authenticated with closes a dead credential path.                                              |
| [ADR-008](docs/adr/008-terraform-remote-state.md): S3 remote state                                   | DynamoDB locking, Terraform Cloud   | Note: ADR-008 is amended. S3 native lockfile replaced DynamoDB locking, so no second service to bootstrap.                                    |
| [ADR-009](docs/adr/009-ecs-arm64-build.md): ARM64 Fargate builds                                     | x86_64 Fargate                      | I configured the estate for ARM64 and cross-build the Rust wheel in CI. I claim the configuration, with no measured saving attached.          |
| [ADR-010](docs/adr/010-graphql-read-facade.md): GraphQL read facade                                  | Full migration, per-screen BFF      | Note: ADR-010 is superseded in part by ADR-011. REST behaviour stayed unchanged while one screen proved the pattern.                          |
| [ADR-011](docs/adr/011-graphql-valuation-hardening.md): server computed valuation and request limits | Client side merge math              | The server computes FX correct totals once. I bound request cost with depth, alias and timeout limits. CI guards schema drift.                |

---

## Testing

| Layer          | Result                                                                                                                                                                  |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend pytest | 1,844 tests collected across 92 test_*.py files (2026-12-10 recount). CI gate: coverage over backend/src only, --cov=src --cov-fail-under=90. Local pyproject gate: 60. |
| MCP            | 165 tests collected across 5 test_mcp_* files.                                                                                                                          |
| GraphQL        | 61 tests across 4 files, including the schema sync guard.                                                                                                               |
| Frontend Jest  | 82 test files. CI gates on frontend/src/**/*.{ts,tsx}: branches 75, functions 80, lines 90, statements 80.                                                              |
| Rust           | 25 unit tests under cargo test, plus clippy in CI.                                                                                                                      |
| Airflow        | DAG structure and handler tests run in the CI airflow job. Airflow is excluded from Codecov and carries no numeric coverage gate, stated plainly.                       |

CI job names, in order: lint, typecheck, test, security, rust, python, airflow, docker, iac, secrets. In lint, I included the GraphQL codegen drift step. In python, I ran ruff, maturin build, alembic checks and pytest on Python 3.13.

---

## Infrastructure (Terraform)

Terraform required_version is at least 1.11. The provider is hashicorp/aws around 6.68. The region is eu-west-2. State sits in the S3 backend bucket stocklens-tfstate (eu-west-2, native lockfile, no DynamoDB). This repo holds 46 .tf files, 184 resource blocks and 14 modules. The sizing below is configuration defaults. It is not a live claim.

| Module     | What it owns                                                                                                                                                                                                                               |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| vpc        | VPC and subnets, created only when no existing IDs are supplied                                                                                                                                                                            |
| network    | Security groups for ALB, ECS tasks, RDS and Redis, plus VPC endpoints                                                                                                                                                                      |
| secrets    | Generated or supplied secrets in Secrets Manager                                                                                                                                                                                           |
| s3         | MLflow artefacts, drift reports and champion buckets, with KMS                                                                                                                                                                             |
| database   | RDS PostgreSQL 18.3, db.t4g.micro default, 20GB growing to 100GB, Multi-AZ                                                                                                                                                                 |
| cache      | ElastiCache Redis 8.0, cache.r6g.micro default (dev tfvars override to cache.t4g.micro), 2 clusters Multi-AZ in production (1 otherwise)                                                                                                   |
| iam        | ECS roles, pipeline roles and the GitHub OIDC deploy role trust                                                                                                                                                                            |
| compute    | ALB, ECS Fargate service (256 CPU, 512 MiB, desired 2, autoscale 2 to 6 at 70% CPU), GPU ASG on g5.xlarge with desired 0                                                                                                                   |
| airflow    | Airflow task wiring for the weekly DAG                                                                                                                                                                                                     |
| mlflow     | MLflow server resources, image default v3.18.0                                                                                                                                                                                             |
| monitoring | CloudWatch alarms and log groups                                                                                                                                                                                                           |
| budgets    | One monthly budget, default $100. Alerts at 80% ACTUAL and 100% FORECASTED to SNS. Advisory only: no anomaly detection resource exists in this module, and no hard cap stops spend.                                                        |
| waf        | Regional web ACL on the ALB: a rate based rule (default 2000 requests per 5 minutes per IP), AWSManagedRulesKnownBadInputsRuleSet, and AWSManagedRulesCommonRuleSet with SizeRestrictions_BODY overridden to count. Logging to CloudWatch. |
| sagemaker  | Optional provisioned endpoint, instance ml.m5.xlarge, gated off by default (enable_sagemaker_endpoint false). It is a provisioned endpoint, not serverless. Prediction serving defaults to Fargate.                                        |

I kept the Redis versions split by place, on purpose, in this table. Compose runs redis:8.8-alpine locally. ElastiCache runs engine 8.0 in Terraform. Postgres splits the same way: postgres:18-alpine in compose, 18.3 on RDS.

---

## CI/CD Pipeline

I keep four workflow files under .github/workflows. In CI, Python runs on 3.13. My Dockerfiles build on python:3.15-slim. That is a skew. I state it rather than hide it. The badges above carry no Python version.

| Workflow   | Trigger                                                       | Purpose                                                                                                                                                                                                                                                                                           |
| ---------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ci.yml     | Push, pull requests, manual                                   | 10 jobs: lint (with GraphQL drift step), typecheck, test, security (npm audit, critical), rust (clippy and cargo test), python (ruff, maturin, alembic, pytest), airflow, docker (compose config and hadolint), iac (Checkov, Trivy, terraform fmt and validate, shellcheck), secrets (gitleaks). |
| codeql.yml | Weekly, Monday 10:00 UTC, plus push and pull requests to main | Four languages: javascript-typescript, python, rust, actions.                                                                                                                                                                                                                                     |
| deploy.yml | Push to main, manual                                          | 10 jobs: switch, features-engine build, five image builds, container scan, terraform plan, terraform apply. Switched off today while the OIDC deploy role is repaired, in plain words: deploys do not run.                                                                                        |
| eval.yml   | Push and pull requests touching agent paths, manual           | 2 jobs: switch and the LangSmith evaluation run. Switched off today for the same repaired role reason.                                                                                                                                                                                            |

I run the Trivy IaC step with exit-code 0. It reports findings. It blocks nothing. I state that plainly because the other IaC steps do gate.

---

## Security Model

| Layer            | Mechanism                                                                                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Passwords        | bcrypt with 12 rounds (72 byte truncation applies), stored hashes only                                                                                                                                                                |
| Session tokens   | HS256 access tokens, 30 minutes. Refresh tokens, 7 days, SHA-256 hashed at rest, jti denylist in Redis. A dummy hash equalises login timing.                                                                                          |
| MCP and OAuth    | RS256 with JWKS, PKCE, CIMD dynamic client registration, one live signing kid, stocklens-mcp-1, in backend/src/mcp/auth.py. Rotation is manual only: I issue a new key and a new kid by hand.                                         |
| Rate limits      | Login 20 per minute, default 100 per minute, MCP 120 per minute, OAuth authorize 20 per minute, agent chat 30 per minute. WebSocket subscriptions are not rate limited by slowapi. I admit that gap in the table rather than bury it. |
| Frontend storage | Tokens in SecureStore, one in-flight refresh shared across callers, biometric gate on resume                                                                                                                                          |
| Network          | WAF rule groups as listed in Infrastructure, three tier security groups, RDS and Redis in private subnets                                                                                                                             |
| CI credentials   | OIDC federation to AWS with no long lived AWS keys in GitHub, while the role works. Today that role needs repair, so deploy and eval stay off.                                                                                        |

---

## Getting Started

### Prerequisites

- Python 3.13 or later, with uv
- Node 22 or later (root package.json engines)
- Docker with Compose

### Backend and services

```bash
cp backend/.env.example backend/.env
# Set JWT_SECRET_KEY in backend/.env to a long random value.
# It is the only variable Settings requires with no default.
docker compose up -d postgres redis mlflow backend
```

At startup, the backend applies Alembic migrations. It serves on <http://localhost:8000> (/docs). MLflow runs on <http://localhost:5001>. PostgreSQL runs on localhost:5432. Redis runs on localhost:6379.

I run database backed tests under the test profile. The pytest service needs postgres_test. So I start it through the profile:

```bash
docker compose --profile test run --rm pytest
make rust-test
```

### Frontend

```bash
cp frontend/.env.example frontend/.env
npm install
npm start
```

EXPO_PUBLIC_API_URL defaults to <http://localhost:8000> in frontend/.env.example. Localhost works only in a simulator. On a physical device, set it to your machine LAN address (for example <http://192.168.1.10:8000>). Keep the phone on the same network.

Root package.json scripts: start, ios, android, typecheck, test, lint, graphql:codegen. I run the app with npm start, or npm run ios and npm run android for a device target.

### Configuration

Only these variables are needed to boot locally:

| Variable            | Purpose                                 | Default or source                                                           |
| ------------------- | --------------------------------------- | --------------------------------------------------------------------------- |
| JWT_SECRET_KEY      | Signs access and refresh tokens         | Required, set in backend/.env, no working default                           |
| DATABASE_URL        | PostgreSQL connection for the backend   | postgresql+asyncpg://stocklens:stocklens@postgres:5432/stocklens in compose |
| REDIS_URL           | Redis connection for cache and sessions | redis://redis:6379/0 in compose and backend/.env.example                    |
| EXPO_PUBLIC_API_URL | API base URL read by the Expo app       | <http://localhost:8000> in frontend/.env.example                            |

I put the full Settings defaults in backend/src/config.py. I explain them in docs/deep-dives.md. A few values are constants in code, not environment variables: the MCP signing kid stocklens-mcp-1, the GraphQL request depth and alias limits, and the cache TTLs (quote 60s, FX 3600s, prediction 6h, LLM extraction 24h, agent session 7d).

### Terraform

Terraform is not a one-command boot. You need a container_image value. There is no default in terraform/variables.tf. You also need a pre-bootstrapped stocklens-tfstate bucket, because the S3 backend points at it. terraform/scripts/bootstrap-state.sh creates that bucket.

```bash
cp terraform/terraform.tfvars.example terraform/terraform.tfvars
# Fill container_image and secrets in terraform/terraform.tfvars.
terraform -chdir=terraform init
terraform -chdir=terraform plan
terraform -chdir=terraform apply
```

### MCP

I documented the Inspector and Claude Desktop setup in [docs/mcp.md](docs/mcp.md). With the backend running:

```bash
npx @modelcontextprotocol/inspector
# Open the Inspector, then use http://localhost:8000/mcp
```

---

## Documentation

| Doc                                                                                    | What it covers                                              | Status          |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------- | --------------- |
| [docs/deep-dives.md](docs/deep-dives.md)                                               | Full technical record behind this README                    | Live            |
| [docs/mcp.md](docs/mcp.md)                                                             | MCP server guide, Inspector and Claude Desktop verification | Live            |
| [docs/CONTEXT.md](docs/CONTEXT.md)                                                     | Domain glossary and shared vocabulary                       | Live            |
| [backend/ml/ARCHITECTURE.md](backend/ml/ARCHITECTURE.md)                               | GlobalLSTM architecture and research record                 | Live            |
| [docs/MASTER_PLAN.md](docs/MASTER_PLAN.md)                                             | Original master implementation plan                         | Historical      |
| [docs/PHASE1_IMPLEMENTATION.md](docs/PHASE1_IMPLEMENTATION.md)                         | Backend foundation, auth and OCR migration                  | Historical      |
| [docs/PHASE1.5_NLP_IMPLEMENTATION.md](docs/PHASE1.5_NLP_IMPLEMENTATION.md)             | NLP cascade OCR system                                      | Historical      |
| [docs/PHASE2_IMPLEMENTATION.md](docs/PHASE2_IMPLEMENTATION.md)                         | Market data layer                                           | Historical      |
| [docs/PHASE2_R4_PRD.md](docs/PHASE2_R4_PRD.md)                                         | Portfolio UX frontend PRD                                   | Historical      |
| [docs/PHASE3_IMPLEMENTATION.md](docs/PHASE3_IMPLEMENTATION.md)                         | LSTM directional forecasting                                | Historical      |
| [docs/PHASE3_R4.5_IMPLEMENTATION.md](docs/PHASE3_R4.5_IMPLEMENTATION.md)               | Rust feature engine port                                    | Historical      |
| [docs/PHASE4_IMPLEMENTATION.md](docs/PHASE4_IMPLEMENTATION.md)                         | MLOps retraining and drift detection                        | Historical      |
| [docs/PHASE5_IMPLEMENTATION.md](docs/PHASE5_IMPLEMENTATION.md)                         | Production deployment on ECS Fargate                        | Historical      |
| [docs/PHASE6_IMPLEMENTATION.md](docs/PHASE6_IMPLEMENTATION.md)                         | LangGraph conversational agent                              | Historical      |
| [docs/REMEDIATION-LOG.md](docs/REMEDIATION-LOG.md)                                     | Record of shipped remediation batches                       | Historical      |
| [docs/REMEDIATION-PLAN.md](docs/REMEDIATION-PLAN.md)                                   | Remediation plan with a historical ledger                   | Historical      |
| [docs/REMEDIATION-STATUS.md](docs/REMEDIATION-STATUS.md)                               | Remediation status snapshot                                 | Historical      |
| [docs/TRACKER.md](docs/TRACKER.md)                                                     | Implementation tracker, including the R14 rebuild record    | Historical      |
| [docs/CODE-REVIEW-2026-11-16.md](docs/CODE-REVIEW-2026-11-16.md)                       | Full code review findings register                          | Historical      |
| [docs/SECURITY-INCIDENT-2026-11-16.md](docs/SECURITY-INCIDENT-2026-11-16.md)           | Committed credentials incident record                       | Historical      |
| [docs/currency_handling_plan.md](docs/currency_handling_plan.md)                       | Multi-currency support, base GBP                            | Implemented     |
| [docs/mcp_stateless_migration_plan.md](docs/mcp_stateless_migration_plan.md)           | MCP stateless migration and auth hardening                  | Implemented     |
| [docs/graphql-implementation-plan.md](docs/graphql-implementation-plan.md)             | GraphQL read facade plan, Phase 8 appendix current          | Implemented     |
| [docs/frontend_agent_integration_plan.md](docs/frontend_agent_integration_plan.md)     | Frontend agent feature integration                          | Implemented     |
| [docs/goal_tool_review.md](docs/goal_tool_review.md)                                   | Review of proposed agent tools against goals                | Review record   |
| [docs/lstm_frontend_implementation_plan.md](docs/lstm_frontend_implementation_plan.md) | LSTM as sole future return metric on receipt details        | Not implemented |

---

## Related Projects

I lead this page with the AI work. My siblings cover the other disciplines I practise. Each one proves a different part of my toolkit.

- [WikiStream](https://github.com/AhmedIkram05/WikiStream): SSE ingestion into ClickHouse and BigQuery, Python and Terraform on Google Cloud.
- [SWE-Qwen](https://github.com/AhmedIkram05/SWE-Qwen): SWE-bench fine-tuning with QLoRA, execution based evaluation, Python and HCL behind it.
- [W3C ETL Pipeline](https://github.com/AhmedIkram05/w3c-etl-pipeline): serverless Azure ETL from W3C logs through Databricks DLT and dbt to Power BI.
- [DevSync](https://github.com/AhmedIkram05/DevSync): full-stack project tracker with real-time collaboration and GitHub OAuth.
- [LAAD](https://github.com/AhmedIkram05/laad): ATM log aggregation and diagnostics, Kafka streaming, layered ML anomaly detection, an agentic RAG assistant on AWS ECS Fargate.

---

## About This Project

I built StockLens as a single maintainer project to learn where each discipline pushes back. OCR pushed on cost, so I built a confidence cascade instead of calling a vision model on every receipt. ML pushed on honesty, so I rebuilt the model after an audit found leakage and a Sharpe computed from a fake label proxy, and I kept the negative result in the tracker. Platform work pushed on credentials and spend. So the estate runs on OIDC, with ARM64 defaults and a $100 monthly budget that alerts instead of capping.

Constraints shaped the current state. One maintainer meant the OIDC deploy role broke quietly and deploys stayed off while I repair it. Cost meant I tore down the AWS estate after the recorded runs. The single committed model.pt carries no seed siblings. There is no regenerated metrics run. The accuracy figure in metrics.json remains transcribed, and I would fix that first on a rebuild: commit a regenerated run with full provenance, partition prediction_log before the cleanup job ever has to scan it, and automate MCP kid rotation instead of rotating by hand.
Nothing here claims the system is live today. The captures are receipts. The tables are recounts. The code is the current record.

---

<p align="center">
  <b>StockLens</b>: scan a receipt, fund a portfolio, forecast direction, query it all through an agent.<br/>
  Built with PyTorch · FastAPI · React Native · Terraform · AWS · GitHub Actions.<br/>
  MIT © Ahmed Ikram
</p>
