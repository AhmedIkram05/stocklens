# StockLens — Deep Dives

> This is the full technical record. I kept `README.md` short. Everything that did not fit there is here, with file and line references. I put it here rather than compress it into the README, where compression would make it dishonest.
>
> I verified every figure in this document against the source tree. Where the implementation and an earlier plan disagree, **the implementation wins and the disagreement is stated.**
>
> **Status (2026-12-10):** StockLens is no longer live online. Figures below are dated receipts from when the system ran. I corrected this document against the code and configuration on 2026-12-10.

---

## Contents

- [Engineering Highlights](#engineering-highlights)
- [MCP Enterprise Server](#-mcp-enterprise-server-streamable-http--oauth-21)
- [LangGraph Conversational Agent](#langgraph-conversational-agent)
- [LSTM Directional Forecasting](#lstm-directional-forecasting)
- [NLP Cascade OCR Pipeline](#nlp-cascade-ocr-pipeline)
- [Rust Features Engine](#-rust-features-engine)
- [Portfolio Analytics & Currency](#portfolio-analytics--currency)
- [Drift Detection](#drift-detection)
- [GraphQL Read Facade](#graphql-read-facade)
- [MLOps & Retraining Pipeline](#mlops--retraining-pipeline)
- [Testing Philosophy](#testing-philosophy)
- [Infrastructure](#infrastructure-terraform)
- [CI/CD Pipeline](#cicd-pipeline)
- [Security Model](#security-model)
- [Known Gaps & Deliberate Ceilings](#known-gaps--deliberate-ceilings)
- [Project Structure](#project-structure)

---

## Engineering Highlights

| Area                       | Decision                                                                                                                       | Why                                                                                                                                                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Container strategy**     | Multi-stage Docker builds for 4 images (backend, airflow, ml-training, sagemaker)                                              | `python:3.15-slim` builder compiles the Rust wheel via maturin; runtime copies only the `.so`. ARM64 cross-build via Buildx.                                                                                                   |
| **Compose topology**       | **One** `docker-compose.yml`, 7 services, 2 profiles (`test`, `ml`)                                                            | `docker compose up -d` starts exactly 4 (postgres, redis, mlflow, backend) with no profile flag. A separate `airflow/docker-compose.yml` adds 4 more (11 total) and joins the same network.                                    |
| **CI pipeline**            | **10 parallel jobs**, no inter-job dependencies                                                                                | lint · typecheck · frontend tests · security · rust · python · airflow · docker · iac · secrets.                                                                                                                               |
| **Agent architecture**     | Manual LangGraph `StateGraph` (not `create_react_agent`) with two-tier history                                                 | Explicit control over the agentic loop; manual history management enables Redis (7-day TTL) + PostgreSQL persistence that survives restarts without context loss.                                                              |
| **ML feature compute**     | Rust/PyO3 native extension replacing pandas                                                                                    | 11 indicator functions → 19 output columns; `features.py` selects 13, Python derives 4 more = the 17-feature model input.                                                                                                      |
| **Network isolation**      | 6 security groups across 3 logical tiers                                                                                       | ALB → ECS tasks → RDS / Redis / MLflow / Airflow. No public database, no direct ECS access.                                                                                                                                    |
| **Frontend proxy**         | None — API calls go direct via `EXPO_PUBLIC_API_URL`                                                                           | Same bundle works in dev (localhost) and prod (ALB DNS). Inlined at build time, so it is config, not a secret.                                                                                                                 |
| **CI/CD auth**             | OIDC federation with AWS — no long-lived credentials                                                                           | IAM role assumed per run. Zero AWS secrets stored in GitHub.                                                                                                                                                                   |
| **MCP server**             | Self-built MCP (hand-built FastAPI JSON-RPC, no SDK dependency, Streamable HTTP, OAuth 2.1 PKCE RS256/JWKS) mounted on FastAPI | 16 tools + 2 resources + 1 prompt from a single source, RFC 8414/9728 discovery, `WWW-Authenticate` with `resource_metadata` + `scope`, 165 tests collected (2026-12-10), dual-version 2025-06-18 + stateless 2026-07-28, CIMD |
| **Drift detection**        | Evidently AI PSI / KS / JSD on features + predictions                                                                          | One library covers distribution, feature, and model drift. Reports to S3, metrics to Postgres.                                                                                                                                 |
| **GraphQL read facade**    | Strawberry read-only `/graphql` + WS subscriptions over a shared read layer                                                    | Verbatim-extracted `queries.py` modules keep REST byte-identical; batch preloads kill N+1; codegen-typed client; 60s poller → Redis pub/sub.                                                                                   |
| **Client-side encryption** | AES encryption of receipt images at rest                                                                                       | Key generated per device, held in SecureStore with `ALWAYS_THIS_DEVICE_ONLY`, applied by `utils/fileCrypto.ts` before the image is written to disk.                                                                            |
| **Responsive layout**      | Breakpoint system (`360 / 414 / 768`) + `ResponsiveContainer`                                                                  | Phone through tablet from one component tree; `ios.supportsTablet` enabled.                                                                                                                                                    |

---

## 🔌 MCP Enterprise Server (Streamable HTTP + OAuth 2.1)

A **self-built MCP server** exposing StockLens's **16 canonical tools**. I built it by hand on FastAPI JSON-RPC. There is **no MCP SDK dependency** (`backend/pyproject.toml` and `backend/uv.lock` contain no `mcp` package). I mounted it over Streamable HTTP with **OAuth 2.1 PKCE S256**, on the existing FastAPI. There is no separate service. I did not duplicate the tools.

Single source of truth: `src/agent/tools.py::_AGENT_TOOLS` → `src/mcp/tools_adapter.py::get_mcp_tools()` → MCP `Tool` definitions. Injected `user_id` / `portfolio_id` are stripped from the advertised `inputSchema` and re-injected server-side from the verified JWT, so a client cannot ask about someone else's portfolio.

> **Modern MCP (2026-07-28):** the server is **dual-version** — it serves the stateless 2026-07-28 core (`server/discover` with `supportedVersions`, per-request `_meta`, explicit `-32022` on unsupported versions, no initialize handshake) alongside legacy 2025-06-18 initialize clients (Inspector, Claude Desktop). `SUPPORTED_VERSIONS = ["2026-07-28", "2025-06-18"]` in `src/mcp/server.py`.
>
> **CIMD:** Client ID Metadata Documents — an HTTPS-URL `client_id` resolved to a metadata document, cached 300s (`auth.py:274`), SSRF-guarded and `redirect_uri`-enforced. `auth.py:287` documents the residual risk honestly: the fetch is not pinned to a resolved IP.

**MCP transport & auth architecture:**

```mermaid
flowchart LR
    subgraph Client["MCP Client<br/>Claude Desktop / Inspector"]
        C[Discovery]
    end

    subgraph WellKnown["Well-Known Discovery"]
        PR[.well-known<br/>oauth-protected-resource<br/>RFC 9728]
        AS[.well-known<br/>oauth-authorization-server<br/>RFC 8414]
        REG[POST /oauth/register<br/>DCR public client]
    end

    subgraph OAuth["OAuth 2.1 PKCE"]
        AUTH[POST /oauth/authorize<br/>email+password+code_challenge]
        CODE[("Redis<br/>oauth:code:{code}<br/>TTL 600s")]
        TOKEN[POST /oauth/token<br/>code+verifier → JWT<br/>refresh_token rotation"]
        REVOKE[POST /oauth/revoke]
    end

    subgraph MCPTransport["MCP Streamable HTTP<br/>mounted on FastAPI"]
        HEALTH[GET /mcp/health<br/>unauthenticated]
        SSE[GET /mcp<br/>SSE event: endpoint]
        RPC[POST /mcp<br/>JSON-RPC 2.0]
        GUARD[verify_mcp_token<br/>decode+blacklist+is_active]
    end

    subgraph Adapter["Single Source Adapter"]
        CANON[16 @tool<br/>src/agent/tools.py<br/>InjectedState]
        ADAPT[src/mcp/tools_adapter<br/>strip injected → inputSchema<br/>ainvoke bridge]
    end

    C --> PR --> AS --> REG --> AUTH --> CODE --> TOKEN --> RPC
    REVOKE -.-> TOKEN
    RPC --> GUARD --> ADAPT --> CANON
    RPC --> HEALTH
    RPC --> SSE

    style OAuth fill:#2d1a3a,color:#fff
    style MCPTransport fill:#1a2a3a,color:#fff
    style Adapter fill:#1a3a2d,color:#fff
```

**OAuth 2.1 PKCE flow (S256):**

| Step | Endpoint                                 | Params                                                            | Storage                                                                 | Notes                                                                                                                  |
| ---- | ---------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1    | `POST /oauth/authorize`                  | `email, password, client_id, redirect_uri, code_challenge, state` | `Redis oauth:code:{code}`, 600s, single-use                             | Authenticates via `verify_password` + `users` table                                                                    |
| 2    | `POST /oauth/token` `authorization_code` | `code, code_verifier, redirect_uri, client_id`                    | `SHA256(verifier) == challenge`, then delete the code                   | Issues a JWT; persists `refresh_tokens.token_hash`. Reuse of a verifier fails — prevents code injection.               |
| 3    | `POST /oauth/token` `refresh_token`      | `refresh_token`                                                   | blacklist check on old JTI, revoke-all on reuse                         | Mirrors `src/auth/router.py` rotation                                                                                  |
| 4    | Every `POST /mcp`                        | `Authorization: Bearer <JWT>`                                     | `verify_mcp_token`: decode + `is_token_blacklisted` + `users.is_active` | 401 carries `WWW-Authenticate: Bearer … resource_metadata="…/.well-known/oauth-protected-resource", scope="mcp:tools"` |

**RFC coverage:**

| RFC  | What                                                      | Where                                                                   |
| ---- | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| 8414 | Authorization Server Metadata                             | `auth.py:377 _as_metadata()`, `/.well-known/oauth-authorization-server` |
| 9728 | Protected Resource Metadata — what clients discover first | `auth.py:398`, `/.well-known/oauth-protected-resource`                  |
| 7517 | JWKS, RS256                                               | `auth.py:143 _public_jwk()`, `/.well-known/jwks.json`                   |
| 9207 | `iss` on authorization responses                          | `auth.py:561`, strict string comparison, no normalisation               |

**Tool adapter contract:**

| Component | Detail                                                                                                                                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source    | `src/agent/tools.py::_AGENT_TOOLS` 16 `StructuredTool` (`InjectedState("user_id"/"portfolio_id")`)                                                                                                                |
| Schema    | `tool.args_schema.model_json_schema()` → `_strip_injected()` removes `user_id`/`portfolio_id` from `properties`/`required`                                                                                        |
| Invoke    | `invoke_tool(name, args, user_id, portfolio_id?)` → `resolve_portfolio_id()` (explicit or oldest portfolio) → `tool.ainvoke({…args, user_id, portfolio_id})` → JSON string → MCP `content: [{type:"text", text}]` |
| Mount     | `src/mcp/server.py:mcp_router` (`/.well-known/*`, `/oauth/*`, `/mcp`) included in `src/main.py` when `MCP_ENABLED`                                                                                                |
| Transport | FastAPI JSON-RPC router; the FastMCP SDK path was removed and there is no SDK dependency                                                                                                                          |

**The 16 tools:**

| Category    | Tools                                                                        |
| ----------- | ---------------------------------------------------------------------------- |
| Portfolio   | `get_portfolio_summary`, `get_portfolio_holdings`, `get_sector_exposure`     |
| Performance | `get_portfolio_performance`, `compare_to_benchmark`                          |
| Analysis    | `get_portfolio_diversification_score`, `compare_tickers_side_by_side`        |
| Market data | `get_market_ohlcv`, `get_market_quote`, `get_ticker_info`, `get_market_news` |
| Forecasting | `get_lstm_forecast`                                                          |
| Spending    | `get_spending_analysis`, `get_recent_transactions`, `get_cash_flow_summary`  |
| Insights    | `get_dividend_insights`                                                      |

Resources: `portfolio://holdings`, `portfolio://summary`. Prompt: `analyze-portfolio`.

**Verification (165 tests collected, 2026-12-10; 5 `test_mcp_*` files):**

```bash
pytest backend/tests/test_mcp_*.py -v   # 165 collected

npx @modelcontextprotocol/inspector    # → http://localhost:8000/mcp, OAuth auto-discovery, 16 tools
```

**Evidence:** [`docs/mcp.md`](mcp.md) · [`docs/mcp-evidence/inspector.log`](mcp-evidence/inspector.log) · [`assets/demos/mcp.gif`](../assets/demos/mcp.gif) and the `mcp-*.png` frames behind it.

**Security checklist:** PKCE S256 mandatory · single-use codes · `state` CSRF binding · refresh rotation with stolen-token revoke-all · `WWW-Authenticate` with `resource_metadata` + `scope` · JWT blacklist in Redis (`bl:*`) · 120/minute on `/mcp` (`RATE_LIMIT_MCP` in `config.py`) · CIMD with SSRF guard · RFC 9207 issuer validation.

> **`kid` rotation status — stated precisely.** RS256 signing with a per-process RSA key is implemented and the public key is published via JWKS. But `_KID` is a single hardcoded constant (`mcp/auth.py:139`, value `stocklens-mcp-1`), so **only one key is ever live**. Rotation is a documented _manual two-step_ — supply a new private PEM, bump `_KID`, retain the old JWK for the token `exp` window. It is **not** automated. REST JWTs remain HS256; MCP access tokens are RS256 with an HS256 fallback when no private key is configured, and refresh tokens stay HS256 for DB-hash stability.

---

## LangGraph Conversational Agent

I built a **2-node ReAct agent** with LangGraph's `StateGraph`. I did not use the `create_react_agent` convenience wrapper. I wanted explicit control over the reasoning loop. For chat history, I used **manual two-tier persistence**. Redis holds the active session state (7-day TTL). PostgreSQL holds durable cross-session history.

```mermaid
flowchart LR
    USER((User)) -->|SSE Stream| API[FastAPI<br/>/agent/chat]
    API -->|Load History| RDS[(PostgreSQL<br/>conversations + agent_conversations)]
    API -->|Active State| RC[(Redis<br/>7d TTL)]
    API --> AGENT[agent node<br/>ChatBedrockConverse]
    AGENT -->|tool_calls| TN[tools node]
    TN -->|ToolResult| AGENT
    AGENT -->|final answer| API

    classDef model fill:#4a1a7a,color:#fff
```

**Configuration:**

| Parameter     | Value                                                         | Notes                                                                                                           |
| ------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Framework     | LangGraph `StateGraph` (manual, no checkpointer)              | Explicit control over the agentic loop                                                                          |
| LLM           | `ChatBedrockConverse` → `amazon.nova-lite-v1:0`               | `BEDROCK_MODEL_ID`; IAM `bedrock:InvokeModel` only, no API key (ADR-007)                                        |
| Tools         | 16 across 7 categories                                        | See [MCP](#-mcp-enterprise-server-streamable-http--oauth-21) — same registry                                    |
| Persistence   | Redis (7-day TTL) + PostgreSQL                                | Survives task replacement without context loss                                                                  |
| Streaming     | SSE via `astream_events`                                      | `on_chat_model_start` / `on_tool_start` / `on_tool_end` / `on_chat_model_stream`                                |
| Judge model   | `AGENT_JUDGE_MODEL_ID = zai.glm-4.7-flash`                    | Aligned after the 2026-12-10 correction: `backend/.env.example` now carries the same value as the code default. |
| Rate limiting | 30 req/min on the agent endpoint                              |                                                                                                                 |
| History cap   | 20 turns, then older messages are summarised (keep last half) |                                                                                                                 |

> **LangSmith, precisely.** `LANGCHAIN_TRACING_V2 = True` with **no** sampling rate — **tracing is 100%**. The `0.1` in the codebase is `AGENT_EVAL_SAMPLE_RATE`, and it gates a different thing: after a production agent response, `agent/service.py:644-645` fires `random.random() < AGENT_EVAL_SAMPLE_RATE` to sample that response into the LangSmith eval dataset as a feedback point. No judge call happens at request time. Earlier docs described this as "tracing at a 10% sample rate", which was wrong.

**Agent eval harness** (`backend/agent_eval/`):

| File                  | Role                                                                                                                                                                                   |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `golden_dataset.json` | Curated questions with expected tool calls and key response points                                                                                                                     |
| `run_experiment.py`   | Loads the dataset into LangSmith, runs the graph, scores **correctness** and **relevance** 0–1 with a `ChatBedrockConverse` judge (`temperature=0`), parse regex `^{key}:\s*(YES\|NO)` |
| `upload_dataset.py`   | Dataset upload helper                                                                                                                                                                  |

Runs in [`eval.yml`](../.github/workflows/eval.yml), path-filtered to `backend/src/agent/**` and `backend/agent_eval/**` so it does not run on unrelated PRs. The workflow's own comment is explicit: **failure here must not block merges** — it is a signal, not a gate. The scoring job itself is gated by that switch too, so while the OIDC deploy role is repaired the evaluation does not run; when it runs, failure is a signal, not a merge gate.

**Conversation lifecycle** (migrations 0010/0011):

- `POST /agent/feedback` — thumbs up/down against a conversation.
- `DELETE /agent/conversations/{id}` — user-initiated deletion, surfaced in `ConversationHistoryScreen`.
- `POST /agent/chat` — the streaming endpoint.

---

## LSTM Directional Forecasting

I forecast direction (DOWN / FLAT / UP) with a **Global LSTM**, over a 5-day horizon from 17 technical features. One backbone is shared across all tickers. The model learns ticker identity through a 16-dim **entity embedding**. An unseen ticker still gets a prediction via the UNK row. It is less accurate. The production champion is a **5-seed probability ensemble**. I average the per-seed softmax probabilities.

```mermaid
flowchart LR
    OHLCV[(OHLCV<br/>adjusted close / high / low / volume)] --> RUST

    subgraph RUST["Rust engine · 11 fns → 19 columns"]
        LR[log_ret 1/5/21d]
        MA[MA 5/10/20/50<br/>re-expressed log(close/MA)]
        RSI[RSI-14 · SMA]
        MACD[MACD 12/26/9 ÷ close]
        RV[vol 30d]
        VR[vol_rank 252d]
    end

    OHLCV --> PY
    subgraph PY["Python · 4 derived"]
        VP[vol_pct<br/>causal expanding rank]
        XR[excess_ret 1/5/21d vs SPY]
    end

    subgraph Model["Global LSTM"]
        EMB[Embedding<br/>vocab → 16]
        FC1[Linear 33 → 112<br/>ReLU]
        L1[LSTM 112]
        L2[LSTM 112]
        DO[Dropout 0.45]
        OUT[Linear 112 → 3]
    end

    RUST --> SEL[13 selected columns]
    SEL --> Model
    PY --> Model
    TICK[Ticker index] --> EMB
    EMB --> FC1 --> L1 --> L2 --> DO --> OUT
    OUT --> FL[Focal Loss γ=1.1879<br/>pt from unweighted CE]
    FL --> OPT[AdamW<br/>lr 8.65e-3 · wd 8.05e-5<br/>CosineAnnealingLR · clip 5.0]
```

**The 17 features** (canonical order, `ml/reference_distributions.py:44-61`):

| #   | Feature          | Computation                                                   | Source |
| --- | ---------------- | ------------------------------------------------------------- | ------ |
| 1   | `log_ret_1d`     | `ln(close_t / close_{t-1})`                                   | Rust   |
| 2   | `log_ret_5d`     | `ln(close_t / close_{t-5})`                                   | Rust   |
| 3   | `log_ret_21d`    | `ln(close_t / close_{t-21})`                                  | Rust   |
| 4   | `ma_5`           | `log(close / 5-day MA)` — scale-free                          | Rust   |
| 5   | `ma_10`          | `log(close / 10-day MA)`                                      | Rust   |
| 6   | `ma_20`          | `log(close / 20-day MA)`                                      | Rust   |
| 7   | `ma_50`          | `log(close / 50-day MA)`                                      | Rust   |
| 8   | `rsi_14`         | 14-day RSI                                                    | Rust   |
| 9   | `macd`           | MACD(12,26) line ÷ close                                      | Rust   |
| 10  | `macd_signal`    | signal(9) ÷ close                                             | Rust   |
| 11  | `macd_hist`      | histogram ÷ close                                             | Rust   |
| 12  | `vol_30d`        | 30-day rolling σ of daily log returns                         | Rust   |
| 13  | `vol_rank`       | 252-day causal rolling percentile of vol                      | Rust   |
| 14  | `vol_pct`        | causal expanding-rank percentile of 30d vol, `min_periods=60` | Python |
| 15  | `excess_ret_1d`  | ticker − SPY, 1 day                                           | Python |
| 16  | `excess_ret_5d`  | ticker − SPY, 5 days                                          | Python |
| 17  | `excess_ret_21d` | ticker − SPY, 21 days                                         | Python |

> **Name correction.** Earlier versions of this document (and `CONTEXT.md`) listed `log_return_1d` / `log_return_5d` / `log_return_21d`. The engine emits **`log_ret_*`**. Code written against the old names raises a `KeyError` in `reference_distributions.build_reference()`.

Bollinger %B/width, ATR, OBV, Williams %R, and ROC are also computed by the engine but **deliberately dropped** in `features.py` — they historically pushed the model toward single-class collapse.

**Training configuration** (`ml/config.py`, all values verified):

| Hyperparameter            | Value                                                                 | Tuned?                                                                   |
| ------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Sequence length           | 30 trading days                                                       | fixed                                                                    |
| Forecast horizon          | 5 trading days                                                        | fixed                                                                    |
| Classes                   | 3 (DOWN / FLAT / UP)                                                  | fixed                                                                    |
| Embedding dim             | 16                                                                    | fixed                                                                    |
| Layers / hidden / dropout | **2 / 112 / 0.45**                                                    | hidden and dropout Optuna                                                |
| Learning rate             | **8.652e-3**                                                          | Optuna, space 1e-4 → 1e-2                                                |
| Weight decay              | **8.046e-5**                                                          | Optuna, space 1e-5 → 1e-2                                                |
| Focal γ                   | **1.1879**                                                            | Optuna, space 1.0 → 3.0                                                  |
| Batch                     | 256                                                                   | fixed (MPS memory)                                                       |
| Epochs                    | 100 + early stop                                                      | patience 15, `min_delta` 5e-3 on smoothed (K=3) val directional accuracy |
| Optimiser                 | AdamW + CosineAnnealingLR (`T_max` = epochs) + grad clip 5.0          |                                                                          |
| Threshold multiplier      | 2.0 × σ₃₀d × √5                                                       | phase-2 sweep, **selected on validation only**                           |
| Split                     | 70 / 15 / 15 chronological + **10-day purge embargo** (`horizon × 2`) |                                                                          |
| Seeds                     | 5 (42–46), mean of per-seed softmax probs                             |                                                                          |
| Class weights             | inverse-frequency, on                                                 |                                                                          |
| Round-trip cost           | 10 bps                                                                |                                                                          |
| Recency filter            | drop tickers with no data in 90 days                                  |                                                                          |

> **Focal loss `p_t` correctness.** `train.py:74-79` computes `pt = exp(-F.cross_entropy(logits, targets, reduction="none"))` — deliberately from the **unweighted** CE. Using the weighted loss would give `exp(-α·log p_t) ≠ p_t` and silently recalibrate the focal factor against the class weights. This was one of the fixes from the R14 audit. (The docstrings at `train.py:64-65,249-250` still say "gamma=2.0", which is the class default, not the champion value.)

**Rejected architecture (recorded, not hidden).** `config.py:559-560` documents that a **V2 design — Conv1D → BiLSTM → Attention → RegimeGate — was built and rejected**: gradients stalled. The champion is the V1 uni-directional Global LSTM.

**Data scale — three different numbers, all real:**

| Universe                    | Count                       | Where it comes from                                                                                                                                    |
| --------------------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Default dev subset          | **53 tickers**              | `ml/config.py:492 _DEV_SUBSET = _ALL_SP500[8::9]`, used when `TRAINING_TICKERS` is unset                                                               |
| Full S&P 500                | **475 tickers**             | `_ALL_SP500`, selected with `TRAINING_TICKERS=ALL`                                                                                                     |
| After 90-day recency filter | **~102 live tickers**       | applied at fetch time in `pipeline.py`                                                                                                                 |
| Ingest scale (historical)   | 7,389 tickers / ~28.2M rows | Kaggle bulk ingest. **No script in `backend/` reproduces this figure** — it is a recorded observation in `TRACKER.md` R14, not a code-verifiable fact. |

`OHLCV_YEARS` **defaults to 6**, not 10. The 10-year figure is the intended production recipe via `ML_OHLCV_YEARS`; `CONTEXT.md` states it as though it were the default.

> **Known wiring gap.** The production ECS task definition does not set `TRAINING_TICKERS` or `ML_OHLCV_YEARS`, so a prod-scheduled run would fall back to the 53-ticker dev subset and 6 years. Tracked as an R14 follow-up in `TRACKER.md`.

**Results.** Committed as [`backend/ml/metrics.json`](../backend/ml/metrics.json):

| Metric                                | Ensemble                           | Baselines (same splits)      |
| ------------------------------------- | ---------------------------------- | ---------------------------- |
| Directional accuracy                  | **53.17%** (n = 2,221, chance 50%) | HGB 50.83% · logistic 49.06% |
| Lift over HGB                         | **+2.34pp**                        | —                            |
| Real-return long-only Sharpe @ 10bps  | **~2.9**                           | —                            |
| Real-return long-short Sharpe @ 10bps | ≈ 0                                | —                            |
| 3-class accuracy                      | ~3.5%                              | —                            |

**Read these honestly.** The headline number clears an independent gradient-boosting baseline on identical splits, which is the meaningful comparison. It is also a **single chronological split** with no walk-forward validation. Hyperparameters were selected on validation, not test (the Optuna objective is smoothed validation directional accuracy, `ml/hpo.py`), but one split still leaves 53.17% resting on a single test period — so treat it as optimistic. `metrics.json` carries this provenance explicitly: the figures are `TRANSCRIBED -- NOT REGENERATED` with `measured_on` unknown, the run's MLflow record and `.optuna/best_hps.json` were never committed, and they cannot be re-derived from source.

**Evaluation methodology** (`ml/evaluate.py`):

- **Directional accuracy** is computed over windows whose true label is UP or DOWN — FLAT is excluded. Chance is therefore 50%, not 33%. At threshold 2.0 roughly 73% of labels are FLAT, so at margin 0 the model almost never predicts FLAT (`evaluate.py` `apply_margin_rule`) and misses most FLAT-labelled windows; that is why 3-class accuracy is ~3.5% while directional accuracy (FLAT excluded) is the headline.
- **Real-return Sharpe** is computed from _actual forward log returns_, in a stride-5 non-overlapping, per-date equal-weight portfolio, annualised by `√(252/5)`, with 10bps round-trip charged once per active position. This replaced a retired "simulated Sharpe" that used a fake ±1% label proxy.

---

## NLP Cascade OCR Pipeline

I built a **confidence-gated cascade**. It escalates to more expensive models only when accuracy warrants it. The cost argument is the point. If Tesseract already read a receipt correctly, that receipt should never cost an LLM call.

```mermaid
flowchart TB
    IMG[(Camera / Gallery<br/>JPEG/PNG)] --> TESS

    subgraph S1["Stage 1 — Tesseract"]
        TESS[ThreadPoolExecutor]
        RE[Regex extraction<br/>total / merchant / date / items]
        SCORE[Heuristic scoring<br/>total 0.88 · merchant 0.90<br/>date 0.85 · items 0.50+N×0.10]
    end

    SCORE --> ESC{escalate?}
    ESC -->|"no — 3 gates passed"| MERGE
    ESC -->|"yes"| VIS

    subgraph S2["Stage 2 — Bedrock Vision"]
        VIS[Converse API<br/>amazon.nova-lite-v1:0<br/>vision input]
        VPARSE[JSON extraction]
    end

    VIS -->|"returns None"| TXT
    subgraph S3["Stage 3 — text-only fallback"]
        TXT[Converse API on raw OCR text]
    end

    TXT -->|"returns None"| DEG
    subgraph S4["Stage 4 — degraded"]
        DEG[partial fields<br/>source = 'degraded']
    end

    VPARSE --> DET[Discrepancy detection]
    DET --> FM[rapidfuzz ≥80<br/>→ merchant confidence 0.95]
    FM --> MERGE[Merge: highest confidence wins per field]
    DEG --> MERGE
    MERGE --> FINAL[(StructuredReceipt<br/>+ per-field confidence + escalation reasons)]

    style TESS fill:#1a3a5c,color:#fff
    style SCORE fill:#2d5a1a,color:#fff
    style VIS fill:#5a1a3a,color:#fff
    style DEG fill:#5a2d1a,color:#fff
```

**Three independent escalation gates** — the cascade fires if _any_ trips:

| Gate                           | Value | Source          | Meaning                                                     |
| ------------------------------ | ----- | --------------- | ----------------------------------------------------------- |
| `CASCADE_CONFIDENCE_THRESHOLD` | 0.7   | `config.py:95`  | overall extracted-field confidence floor                    |
| `CASCADE_OCR_CONFIDENCE_FLOOR` | 0.6   | `config.py:96`  | Tesseract's own read quality is too poor to trust the parse |
| `MERCHANT_VERIFIED_CONFIDENCE` | 0.95  | `cascade.py:56` | merchant didn't match a known merchant at ≥80               |

Plus `RECONCILIATION_TOLERANCE = Decimal("0.05")` (`cascade.py:57`) — the line items must add up to the extracted total — and an LLM acceptance floor of 0.75 confidence on the returned JSON.

**Caching:** `LLM_CACHE_TTL = 86400` (24h) keyed on `llm_cache:{sha256(text)[:16]}`. `ENRICH_STATUS_TTL = 3600` is a separate 1-hour status cache.

**Escalation reasons** are logged as a structured comma-joined list — this is what makes thresholds tunable without reproducing user receipts.

> **Two corrections to earlier docs.** The escalation is **vision-first with a text-only fallback** (`cascade.py:651-655`), not "vision, then text, then give up" as a flat list — vision is tried first and the text LLM only runs when vision returns `None`. And the model is **Amazon Nova Lite**, not Claude Haiku. `src/receipts/router.py:137` still carries a "Bedrock Haiku" docstring and is wrong.

**Fallback client.** `frontend/src/services/ocrService.ts` implements an OCR.Space-based fallback that takes the API key as a **function parameter**. Nothing in `frontend/src` calls it — the only consumer is its own unit test. It previously read a key from `app.json`'s `extra` block; that block has been removed (see [Security Model](#security-model)). The production path is the backend cascade exclusively.

---

## ⚡ Rust Features Engine

I wrote a native Rust extension via **PyO3/Maturin**. It replaces pandas in the feature-computation hot path. I built it as a `pip install`-able wheel. CI cross-builds it for ARM64 with `maturin build --release`.

**Counting these correctly** — three numbers that are easy to conflate:

| Quantity                                   | Count  | Meaning                                                                   |
| ------------------------------------------ | ------ | ------------------------------------------------------------------------- |
| `.rs` source modules                       | **13** | 11 indicators + `lib.rs` (registration) + `compute_all.rs` (orchestrator) |
| `#[pyfunction]` exports                    | **12** | 11 indicators + `compute_all_features`. **Zero classes.**                 |
| Columns returned by `compute_all_features` | **19** | the actual output contract                                                |
| Columns the model consumes                 | **13** | selected in `features.py:119-133`                                         |
| Plus Python-derived                        | **4**  | `vol_pct` + 3 excess returns → **17 model features**                      |
| Inline `#[cfg(test)]` tests                | **25** | all unit tests; `tests/` holds only `.gitkeep`                            |

**Exported functions:**

| Function                     | Parameters                | Returns                               | Cost               |
| ---------------------------- | ------------------------- | ------------------------------------- | ------------------ |
| `compute_log_returns`        | close, periods            | `dict` of `log_ret_{p}d`              | O(n·p)             |
| `compute_moving_averages`    | close, windows            | `dict` of `ma_{w}`                    | O(n·k) sliding sum |
| `compute_rsi`                | close, period             | array                                 | O(n)               |
| `compute_macd`               | close, fast, slow, signal | `dict` macd / macd_signal / macd_hist | O(n)               |
| `compute_rolling_volatility` | close, period             | array                                 | O(n)               |
| `compute_volatility_rank`    | close, period             | array (window hardcoded to 30)        | O(n·period)        |
| `compute_bollinger`          | close, period, num_std    | `dict` **bb_pctb, bb_width**          | O(n)               |
| `compute_atr`                | high, low, close, period  | array                                 | O(n)               |
| `compute_obv`                | close, volume             | array                                 | O(n)               |
| `compute_williams_r`         | high, low, close, period  | array                                 | O(n)               |
| `compute_roc`                | close, period             | array                                 | O(n)               |
| `compute_all_features`       | close, high, low, volume  | all 19 columns, one `PyDict`          | batched            |

**Source modules:**

```
backend/ml/features-engine/src/
├── lib.rs                 # module registration, 12 wrappers, alloc_nans / ema / get_slice
├── compute_all.rs         # batched orchestrator → 19 columns
├── log_returns.rs         # multi-period log returns
├── moving_averages.rs     # sliding-window SMA
├── rsi.rs                 # RSI via simple moving mean (pandas parity)
├── macd.rs                # MACD + signal + histogram
├── rolling_volatility.rs  # rolling σ of log returns (numpy-free compute_raw core)
├── volatility_rank.rs     # rolling percentile rank
├── bollinger.rs           # %B and bandwidth
├── atr.rs                 # ATR via simple moving mean of true range
├── obv.rs                 # on-balance volume
├── williams_r.rs          # Williams %R
└── roc.rs                 # rate of change
```

**Three formula corrections.** The docstring at `rsi.rs:1-2` states the simple moving mean is used _deliberately_, to match `pandas.Series.rolling().mean()` — the reference implementation the features are compared against. Wilder's smoothing is the textbook formulation, but it is not what this engine computes, and parity with the comparison baseline is the right call. `atr.rs:4` is likewise SMA, not Wilder's. And `compute_bollinger` returns **`bb_pctb` and `bb_width` only** — there are no upper/middle/lower arrays, contrary to an earlier version of this document.

> **"Zero-cost abstractions"** is a design description, not a measurement. The code is genuinely allocation-light: `alloc_nans` is one `vec![f64::NAN; n]` per output column, and the moving averages and rolling volatility maintain running sums rather than re-slicing. But **there is no benchmark in this repository**, so no speedup number is claimed here.

**Build & versions:** edition 2021 · crate `features-engine` 0.1.0 · `pyo3` 0.30 · `numpy` 0.30 · `rand` 0.10.3 (dev) · `maturin >=1.15,<2` · Python module name `features_engine`.

> **Running `cargo test` locally.** The crate builds **without** the `extension-module` feature by default (`Cargo.toml:17`), so pyo3 embeds an interpreter whose `sys.path` comes from the base CPython prefix — a numpy installed in a virtualenv is invisible to it and most of the 25 tests fail with `ModuleNotFoundError: No module named 'numpy'`. CI is unaffected because it installs numpy into the same interpreter pyo3 links. Build with `--features extension` if you want the local run to work.

---

## Portfolio Analytics & Currency

**Time-weighted return** is what I use, with explicit cash-flow handling. I took no Dietz shortcuts. For benchmark comparison I use **tracking error** and **information ratio**.

```mermaid
flowchart LR
    subgraph Input["Data"]
        YH[yfinance<br/>thread pool + tenacity retries]
        PG[(PostgreSQL<br/>transactions · cash_flows)]
    end

    subgraph Cache["Hybrid cache"]
        PGC[PostgreSQL ohlcv_prices<br/>indexed range reads]
        RC[Redis quote cache<br/>60s TTL]
    end

    subgraph Compute["Engine"]
        CB[Weighted-average<br/>cost basis]
        TWR[Cash-flow-aware TWR]
        BEN[SPY comparison]
    end

    BEN --> TE[Tracking error]
    BEN --> IR[Information ratio]
    BEN --> VOL[Annualised volatility]

    YH --> PGC & RC
    PGC & RC --> TWR
    PG --> CB --> TWR
    TWR --> BEN
```

| Decision                                                | Why                                                                                                                                                       |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Hybrid cache** — Postgres for OHLCV, Redis for quotes | OHLCV is large and immutable → indexed table with range queries; quotes are small and volatile → Redis with a short TTL. Avoids memory pressure on Redis. |
| **Separate market + performance modules**               | yfinance wrapping (thread pool, rate limits) stays out of the pure TWR/benchmark logic. ADR-004.                                                          |
| **Synchronous yfinance**                                | The async client is incomplete; wrapped in `run_in_executor` (8 workers) with `tenacity` retries. ADR-001.                                                |
| **Explicit `cash_flows` table**                         | Each flow is a dated, typed row — removes the ambiguity of a generic ledger and makes TWR provably correct. ADR-002.                                      |
| **Weighted-average cost basis**                         | `transactions/router.py:162-163` updates in one expression: `(existing_shares × existing_basis + new_shares × price) / new_shares`.                       |
| **Benchmark is configurable, SPY by default**           | Restricted to `("SPY", "QQQ")` in `performance/queries.py:437`; defaults to `SPY` in the GraphQL schema and agent tools.                                  |

**Multi-currency (GBP base).** All monetary values are normalised to GBP:

- `src/market/fx.py` resolves a ticker's currency and exchange server-side from the ticker itself, falling back to GBP.
- `fx_rate_to_gbp` is defined as **GBP per 1 native unit** (not the reciprocal), cached in Redis.
- Migration `0008_currency_instruments_gbp` added an `instruments` table plus three snapshot columns — `holdings.currency`, `holdings.fx_rate_to_gbp`, `holdings.average_cost_basis_gbp` — and `transactions.total_amount_gbp`.
- Values are stored in both native and GBP so the original is never lost, and both are surfaced through GraphQL.

> **The trade-off, stated plainly:** the system uses **today's** FX rate everywhere. There is no historical FX series. This corrects the _magnitude_ of cross-currency totals but not the _timing_ of FX drift — a GBP base figure for a USD-denominated holding bought a year ago is marked at today's rate. A historical FX table is the obvious next rung.

---

## Drift Detection

It lives in **`backend/src/drift/`**, not `backend/ml`. I made it an application service. The Airflow DAG invokes it. Its own REST surface invokes it too.

| Metric  | Threshold  | Definition                                               | Source                          |
| ------- | ---------- | -------------------------------------------------------- | ------------------------------- |
| **PSI** | **≥ 0.25** | Population Stability Index, 10 bins                      | `config.py:74`, `service.py:29` |
| **KS**  | **≥ 0.30** | two-sample Kolmogorov–Smirnov, `scipy.stats.ks_2samp`    | `config.py:75`, `service.py:81` |
| **JSD** | **≥ 0.30** | Jensen–Shannon divergence on the prediction distribution | `config.py:76`                  |

Evidently 0.7.23 renders the HTML report. Comparisons use `>=`, so a metric exactly at threshold alerts.

The detector also emits a **`prediction_js`** metric type, which is the model-drift leg of the suite: it compares the distribution of predicted classes against the reference captured at champion-training time. Without it, this would only be input drift.

**REST surface** (undocumented until now, and required by migration `0005`):

| Endpoint             | Purpose                                |
| -------------------- | -------------------------------------- |
| `POST /drift/run`    | execute a drift run now                |
| `GET /drift/runs`    | list past runs                         |
| `GET /drift/summary` | current drift state per ticker/feature |

Results persist to the `drift_metrics` Postgres table; every `GET /predict/{ticker}` writes to `prediction_log`, which is what makes the comparison possible. The Airflow `cleanup` task prunes `prediction_log` beyond 90 days and `drift_metrics` beyond 365 days.

---

## GraphQL Read Facade

I built a **read-only Strawberry GraphQL layer** at `/graphql`. It is one typed read graph over a **shared read layer**. I extracted that layer verbatim from the REST routers (ADR-010). REST remains the only write, OCR and upload path.

```mermaid
flowchart LR
    subgraph Client["RN app"]
        Q[graphqlRequest<br/>1 POST /graphql]
        WS[graphql-ws<br/>1 shared socket]
    end

    subgraph GQL["FastAPI /graphql"]
        RES[Resolvers<br/>ownership once<br/>at Portfolio]
        SUB[marketQuote +<br/>portfolioValuation<br/>subscriptions]
        POLL[60s poller<br/>refcount registry]
    end

    subgraph Shared["Shared read layer"]
        PQ[portfolios/queries]
        FQ[performance/queries]
        GQ[market/quotes<br/>get_quote, 60s]
    end

    DB[(PostgreSQL<br/>asyncpg)]
    REDIS[(Redis<br/>cache + pub/sub)]

    Q --> RES
    RES --> PQ & FQ --> DB
    RES --> GQ --> REDIS
    WS --> SUB
    SUB -->|"replay + ticks"| REDIS
    POLL --> GQ
    POLL -->|"publish quote:stream:{symbol}"| REDIS
```

**Shared read layer** — verbatim moves, leading `_` dropped, zero REST behaviour change:

| Module                   | Extracted from          | Contents                                                                                                                                   |
| ------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `portfolios/queries.py`  | `portfolios/router.py`  | `fetch_portfolios_from_db`, `fetch_portfolio_by_id`                                                                                        |
| `performance/queries.py` | `performance/router.py` | 11 read helpers + `get_portfolio_performance` / `get_benchmark_comparison` / `get_bulk_portfolio_performance`                              |
| `market/quotes.py`       | `market/router.py`      | `get_quote` — Redis `quote:{T}` → miss → `fetch_quote` → `SETEX 60s`. Redis failures degrade; provider failures propagate as REST 503.     |
| `graphql/streaming.py`   | new                     | 60s poller + in-process refcount registry, 10s per-symbol fetch cap, per-symbol publish with skip-on-error, idempotent lifespan start/stop |

**Resolver contract:**

| Area                  | Rule                                                                                                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ownership             | Verified once at Portfolio resolution; children scope by `portfolio_id` (CONTEXT.md constraint #7)                                                                                                                         |
| N+1                   | List query preloads children via 3 batched reads + 1 bulk compute into `info.context`; each batch helper asserted called exactly once per query                                                                            |
| `market_quote`        | Ticker uppercased + regex-validated; provider failure → `Quote temporarily unavailable` (REST-503 parity message)                                                                                                          |
| `portfolio_valuation` | Ownership re-checked on every tick; reuses `compute_holding_performance` (FX-aware) and skips TWR/OHLCV. Cache replay on connect, then pub/sub ticks                                                                       |
| Request limits        | Depth 10, 50 aliases, 30s execute timeout (subscriptions exempt), parser cache — Strawberry extension factories                                                                                                            |
| WS auth               | HTTP and WS share one `context_getter` branched on connection type; WS carries no headers, so auth is per-subscription via `connection_params.authToken` (decode + blacklist, no DB fetch — market data isn't user-scoped) |
| Stream                | Last-value replay first (subscribe-before-read, no tick gap), then pub/sub ticks; at-most-once per tick                                                                                                                    |
| Scalars               | Money `float`, ids `ID`, ISO dates; Strawberry auto-camelCases fields — the RN mapper converts back to the REST snake_case shape                                                                                           |

**Frontend** (`graphql-codegen` from committed root `schema.graphql`, never live introspection): `client.ts` (typed POST + query doc + camelCase→snake_case mappers, including `applyValuation`), `subscriptionClient.ts` (singleton `graphql-ws`, Bearer `connectionParams`). `PortfolioDetailScreen` reads one query plus one `portfolioValuation` stream; the per-tick math that used to live client-side (`quoteMerge.ts`) is gone because the server computes and FX-converts it.

| Plan said                        | As built (why)                                                                                                 |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Docs/queries in snake_case       | Schema is camelCase (Strawberry default) — docs written in camelCase + client-side mapper                      |
| `Depends(get_current_user)` ctx  | 500'd every WS handshake (spike-proven) → manual-auth branch on connection type                                |
| `compute_*_response` split       | Single wrapper per route (resolvers re-verify ownership anyway)                                                |
| Tests at `src/graphql/*.test.ts` | Repo `__tests__/**/*.unit.test.ts` convention                                                                  |
| Raw byte drift diff              | Parsed-schema comparison in `test_graphql_schema_sync.py`; CI regenerates `generated.ts` and fails on any diff |

> **The drift check is enforced in CI.** The `lint` job in `ci.yml` regenerates `generated.ts` from the committed `schema.graphql` and fails on any diff (ADR-011). The snippet below remains the manual equivalent.

```bash
# Run manually. Empty diff = in sync. The committed file keeps a header, so skip 8 lines.
docker compose exec backend python -c "from src.graphql.schema import schema; print(schema.as_str())" \
  | npx prettier --parser graphql | diff - <(tail -n +9 schema.graphql) && echo SYNCED
```

**Ceilings:** the subscriber registry is in-process, so it assumes a single replica (multi-replica needs a Redis-backed registry); WS handshakes are not rate limited because slowapi has no WS support; WS auth happens at `connection_init` only, so a reconnect needs a fresh token; Yahoo data is ~15 minutes delayed, so the stream is **near-real-time, never "live"**.

---

## MLOps & Retraining Pipeline

I orchestrate weekly retraining with **Apache Airflow 3.3.2**. I pair champion and challenger evaluation. I monitor distribution drift.

```mermaid
flowchart TB
    START((Mon 06:00 UTC<br/>dag_id stocklens_weekly_retraining)) --> ING

    ING[ingest_training_universe<br/>PythonOperator → seed_ohlcv.py]
    ING --> CHK{check_new_ohlcv_data<br/>max date advanced ≥ 14d?}

    CHK -->|"no new data"| SKIP1[skip_retraining]
    CHK -->|"yes / no champion"| TRAIN

    TRAIN[train_challenger<br/>EcsRunTaskOperator<br/>GPU g5.xlarge, EC2 launch]
    TRAIN --> DRIFT[run_drift_detection<br/>PSI 0.25 · KS 0.30 · JSD 0.30]
    DRIFT --> CLEAN[cleanup<br/>prediction_log >90d · drift_metrics >365d]

    TRAIN -.->|"internally"| ML
    subgraph ML["inside ml.pipeline (the ECS task)"]
        F[Rust features: 19 cols → 13]
        D[chronological 70/15/15 + 10d embargo]
        T[5-seed GlobalLSTM training]
        E[real-return eval]
        G{paired McNemar gate<br/>>2pp AND p<0.05}
        G -->|"yes"| P[promote: MLflow alias + disk + model_registry]
        G -->|"no"| K[keep champion]
    end

    P --> S3[(S3<br/>model.pt + model.tar.gz<br/>drift HTML reports)]

    style TRAIN fill:#2d1a3a,color:#fff
    style DRIFT fill:#3a1a1a,color:#fff
    style G fill:#3a2d1a,color:#fff
```

**DAG configuration** (`airflow/dags/weekly_retraining.py`):

| Setting                  | Value                          |
| ------------------------ | ------------------------------ |
| `dag_id`                 | `stocklens_weekly_retraining`  |
| Schedule                 | `0 6 * * 1` — Monday 06:00 UTC |
| `catchup`                | `False`                        |
| `max_active_runs`        | 1                              |
| `dagrun_timeout`         | 6h                             |
| Task `execution_timeout` | 4h                             |
| Retries                  | 1, 15-minute delay             |
| `start_date`             | 2026-07-06 UTC                 |

**5 numbered tasks, 1 branch point** (plus the `skip_retraining` EmptyOperator sink):

| Task                       | Operator                 | What it does                                                                                                                                      |
| -------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ingest_training_universe` | `PythonOperator`         | runs `backend/scripts/seed_ohlcv.py`; `TRAINING_TICKERS=ALL`; fetches `ml_ohlcv_years + 2` for buffer                                             |
| `check_new_ohlcv_data`     | `BranchPythonOperator`   | staleness guard — train only if `MAX(ohlcv_prices.date)` advanced ≥ 14 days past the champion's `trained_at`; no champion → bootstrap train       |
| `train_challenger`         | **`EcsRunTaskOperator`** | the whole of `ml.pipeline` on the GPU fleet; `launch_type="EC2"`, container `ml-training`, `reattach=True`, 360 waiter attempts, 12 env overrides |
| `skip_retraining`          | `EmptyOperator`          | sink                                                                                                                                              |
| `run_drift_detection`      | `PythonOperator`         | PSI/KS/JSD over portfolio tickers + SPY → `drift_metrics` rows + Evidently HTML → S3                                                              |
| `cleanup`                  | `PythonOperator`         | retention pruning                                                                                                                                 |

> **The DAG does not run Optuna.** Training is delegated wholesale to the ECS task, which executes `ml.pipeline`. `ml/hpo.py` is a **separate manual entry point** — not called by the DAG and not called by `pipeline.py`. The champion hyperparameters were tuned in a prior HPO run and then frozen into `ml/config.py` as constants. This is worth stating plainly: the weekly loop retrains with a fixed recipe, and re-tuning is a deliberate human step.

**Champion promotion** (`ml/promotion_stats.py`):

| Step        | Behaviour                                                                                                                                                                        |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Re-score    | The champion is loaded from `model.pt` **or** its `model_seed*.pt` siblings and its probabilities are averaged — so the gate scores the champion exactly as production serves it |
| CPU only    | Deliberately: MPS crashes inside `F.embedding` on checkpoint load                                                                                                                |
| Vocab remap | This run's ticker indices are mapped into the champion's vocabulary. Without this, embedding row _i_ refers to a different ticker and silently corrupts the comparison           |
| Gate 1      | `da_improvement > 0.02` — effect size, strict greater-than                                                                                                                       |
| Gate 2      | Exact two-sided McNemar `p < 0.05`, computed with stdlib `math.comb`. **No scipy dependency**                                                                                    |
| Fallback    | `should_promote` — one-sided binomial with continuity correction, used only when no champion checkpoint exists or paired re-scoring throws                                       |

An unpaired comparison promotes noise; pairing the per-window decisions is what makes the test valid.

**Deployment shapes:**

|             | Local                                                                   | Production                                                                                   |
| ----------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Executor    | `LocalExecutor`                                                         | ECS Fargate ARM64                                                                            |
| Auth        | `FabAuthManager`                                                        | same image, ECS service                                                                      |
| Metadata DB | PostgreSQL `airflow_db` (the Dockerfile's SQLite default is overridden) | RDS PostgreSQL                                                                               |
| API server  | `:8080`                                                                 | `webserver` service, 512 CPU / 1024 MB                                                       |
| Task defs   | —                                                                       | 4: `webserver`, `scheduler`, `trigger_retrain`, `ml_training`                                |
| Trigger     | cron                                                                    | cron **+** a CloudWatch **EventBridge rule `drift_retrain`** for closed-loop drift → retrain |

> **MLflow version — aligned.** Local and production both run **v3.18.0** (`terraform/variables.tf` default `ghcr.io/mlflow/mlflow:v3.18.0`). Local compose serves MLflow on port 5001 with a SQLite backend store; production serves it on container port 5000 with RDS PostgreSQL metadata and S3 artifacts.

**Champion delivery:** `model.pt` and a `model.tar.gz` bundle are published to S3 via `CHAMPION_S3_URI`, and the model is registered in the Postgres `model_registry` table with alias `champion`. EFS provides transit-encrypted mounts at `/model_artifacts` and `/mlflow` — **but only for the Airflow task definitions** (`terraform/modules/airflow/main.tf:506-523`). The backend ECS task definition declares no volumes at all; the backend reaches the champion through S3, not EFS.

---

## Testing Philosophy

| Tier         | Framework                                           | Scale                                                                     | Gate                                                                       |
| ------------ | --------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **Backend**  | pytest · pytest-asyncio · pytest-cov · pytest-xdist | 92 `test_*.py` files (recursive) · **1,844 collected tests** (2026-12-10) | `--cov-fail-under=90` in CI; `fail_under = 60` locally in `pyproject.toml` |
| **Frontend** | Jest · React Native Testing Library · jest-expo     | 82 Jest files (2026-12-10)                                                | branches ≥ 75, functions ≥ 80, lines ≥ 90, statements ≥ 80                 |
| **Rust**     | `cargo test` + clippy                               | **25 inline unit tests** across 13 modules                                | `cargo clippy --all-features -- -D warnings` + `cargo test`                |
| **Airflow**  | pytest                                              | **25 tests** (`dags/test_dag.py` + `dags/test_handlers.py`)               | DAG parses with zero import errors; schedule and default-args assertions   |

> **Counts corrected 2026-12-10.** Backend collection is 1,844 tests across 92 `test_*.py` files (recursive), including 165 MCP tests (5 files) and 61 GraphQL tests (4 files); frontend has 82 Jest files. Earlier figures in this document are superseded.
>
> **The coverage gates live only in CI.** `frontend/jest.config.js` contains no `coverageThreshold`; the thresholds are a CLI flag on `ci.yml:79`. A green local `npm test -- --coverage` therefore says nothing about gate compliance. Backend is the mirror image: the backend 90% gate is `--cov-fail-under=90` on the CLI, while `backend/pyproject.toml:113` sets `fail_under = 60` for local runs. Moving both into config would make the two environments agree.

**Measured frontend coverage** (92 instrumented files): lines 93.3% · branches **77.1%** · functions 88.78%. Branches have **2.1pp of headroom** against the 75% gate. The lowest-covered file is the largest screen, `AgentChatScreen.tsx` at 61.9%; `ReceiptDetailsScreen.tsx` sits at 77.2% after its refactor.

**Key patterns:**

- **Real dependencies in integration tests** — PostgreSQL 18 and Redis 8.8 as containers; a `_migrate_db` fixture runs Alembic once per session.
- **Parallel execution** — `pytest -n auto --dist loadfile`.
- **Rate limiter bypass** — tests set `RATE_LIMIT_LOGIN=1000/second` to avoid false throttling.
- **Tool registry assertion** — `test_registry_has_expected_names` asserts exactly 16 tools are registered.
- **Exit-code preservation** — the frontend and backend jobs capture the test exit code into `$GITHUB_ENV` and re-assert it _after_ the `if: always()` coverage upload. Coverage always uploads; a failing test still fails the job. The backend job also rewrites `SF:src/` → `SF:backend/src/` so Codecov's paths resolve from the repo root.
- **Airflow tests parse without a metadata DB** — `dags/conftest.py` supplies the 14 Airflow Variables as `AIRFLOW_VAR_*` environment variables, so `Variable.get` resolves at import time. Without this the DAG module cannot even be parsed in CI.
- **Test-to-production ratio** — ~15,200 lines of frontend tests against ~17,500 lines of source.

> **Two claims removed.** Earlier versions of this document asserted property-based (Hypothesis) tests and nightly `mutmut` mutation testing. **Neither exists** in this repository — there is no Hypothesis dependency and no mutation-testing job or cron. They have been deleted rather than softened.

> **Flakiness note.** The integration suites exceed Jest's default 5s timeout under `--coverage` instrumentation on a loaded machine (12 suites failed with `Exceeded timeout of 5000 ms`; all passed immediately without coverage). This is machine-load sensitivity on a genuinely tight timeout, not test rot — but `testTimeout` in `jest.config.js` should be raised.

---

## Infrastructure (Terraform)

I have **14 modules, 184 resource blocks** (`required_version >= 1.11` · `hashicorp/aws ~> 6.68` · `hashicorp/random ~> 3.6` · CI pins Terraform 1.15). I run a single region: **eu-west-2**.

**VPC topology:**

```mermaid
flowchart TB
    subgraph VPC["VPC eu-west-2 · 10.0.0.0/16"]
        subgraph AZ1["eu-west-2a"]
            PUB1[Public subnet]
            PRIV1[Private subnet]
        end
        subgraph AZ2["eu-west-2b"]
            PUB2[Public subnet]
            PRIV2[Private subnet]
        end
    end

    IGW[Internet Gateway]
    NAT[NAT Gateway<br/>gated by enable_nat_gateway]
    WAF[WAFv2<br/>rate-limit + KnownBadInputs + CommonRuleSet]
    ALB[ALB<br/>HTTP listener · public subnets]

    subgraph App["ECS Fargate ARM64"]
        API[FastAPI backend<br/>desired 2 · min 2 · max 6<br/>CPU 70% / RPS 100]
    end

    subgraph MLOps["ECS Fargate ARM64 · separate services"]
        AF[Airflow<br/>webserver + scheduler]
        MF[MLflow]
        SM[SageMaker endpoint<br/>ml.m5.xlarge · network isolated]
        GPU[GPU training fleet<br/>g5.xlarge ASG 0→4 · IMDSv2]
    end

    RDS[(RDS PostgreSQL 18.3<br/>db.t4g.micro · Multi-AZ<br/>gp3 20→100 GB)]
    RC[(ElastiCache Redis 8.0<br/>cache.r6g.micro · TLS + AUTH)]
    EFS[(EFS<br/>Airflow mounts only)]
    S3[(S3<br/>receipts · mlflow-artifacts<br/>drift-reports)]
    CW[CloudWatch<br/>9 alarms · dashboard · SNS]
    BUDGET[AWS Budget<br/>$100/month]

    IGW --> WAF --> ALB --> PUB1 & PUB2
    PUB1 & PUB2 --> NAT --> PRIV1 & PRIV2
    PRIV1 & PRIV2 --> API
    PRIV2 --> AF & MF & SM
    API --> RDS & RC & S3
    AF --> RDS & EFS & S3
    MF --> RDS
    AF --> GPU
    CW -.-> RDS & RC & API
    BUDGET -.-> CW

    style VPC fill:#1a1a2e,color:#fff
    style App fill:#2d2d4a,color:#fff
    style MLOps fill:#2d2d4a,color:#fff
```

**Modules:**

| Module         | Resources | Configuration                                                                                                    |
| -------------- | --------- | ---------------------------------------------------------------------------------------------------------------- |
| **vpc**        | 11        | 10.0.0.0/16, public + private subnets per AZ, IGW, optional NAT                                                  |
| **network**    | 19        | **6 security groups** — alb, ecs_tasks, rds, redis, mlflow, airflow; Cloud Map private DNS                       |
| **secrets**    | 12        | DB password, JWT secret, Redis auth, LangSmith key — `random_password` generated when the variable is left empty |
| **s3**         | 21        | 3 buckets (receipts, mlflow-artifacts, drift-reports) + KMS CMK, lifecycle, versioning, public-access block      |
| **database**   | 4         | RDS PostgreSQL **18.3**, `db.t4g.micro`, gp3 20→100 GB, deletion protection                                      |
| **cache**      | 2         | ElastiCache **Redis 8.0**, 2 clusters in production (1 otherwise), at-rest + transit encryption, AUTH token      |
| **iam**        | 31        | ECS exec/task roles, GitHub OIDC provider + deploy role, SageMaker exec role, Bedrock model grants               |
| **compute**    | 26        | ECR (scan-on-push), ECS cluster, ALB, task def, autoscaling, **GPU launch template + ASG**, EFS                  |
| **mlflow**     | 5         | Cloud Map service, 2 task defs, ECS Fargate service                                                              |
| **airflow**    | 9         | log group, 4 task defs, 2 services, EventBridge drift→retrain rule                                               |
| **waf**        | 5         | WebACL + logging + log group + ALB association                                                                   |
| **monitoring** | 13        | SNS topic + email, 9 CloudWatch alarms, metric filter, dashboard                                                 |
| **sagemaker**  | 5         | model, rotating KMS key, endpoint config, **endpoint**                                                           |
| **budgets**    | 1         | `aws_budgets_budget`, monthly COST                                                                               |

**As-built reality versus what earlier docs claimed:**

| Earlier claim                                           | What the code does                                                                                                                                                                                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "ElastiCache Redis 8.8"                                 | Terraform pins **8.0** (`modules/cache/main.tf`). Redis 8.8 (`redis:8.8-alpine`) is the local compose image only.                                                                                                                                             |
| "WAF + OWASP CRS"                                       | Three rules in `terraform/modules/waf/main.tf`: an IP rate-limit (2000/5min prod, 5000 dev), `AWSManagedRulesKnownBadInputsRuleSet`, and `AWSManagedRulesCommonRuleSet` (with `SizeRestrictions_BODY` set to count).                                          |
| "S3 + DynamoDB remote state"                            | S3 backend with **`use_lockfile = true`** (S3-native conditional write on `<key>.tflock`). No `dynamodb_table`. ADR-008 has been amended to record this.                                                                                                      |
| "S3 + CloudFront delivery"                              | **No CloudFront resources exist.** There is one TODO comment at `network/main.tf:19`.                                                                                                                                                                         |
| "EFS mount = zero-copy inference on Fargate"            | EFS is mounted **only by the Airflow task definitions**. The backend ECS task definition declares no volumes; `config.py:57 PREDICTION_MODEL_PATH=/model_artifacts/champion/model.pt` is unmounted in production, where the champion is read from S3.         |
| "$100/month budget **hard cap** with anomaly detection" | $100 monthly budget with alerts at 80% actual and 100% forecast → SNS. **Alerts are advisory, not a cap** — there is no spend enforcement. Cost Explorer anomaly detection is **commented out** (`budgets/main.tf:31-42`).                                    |
| "SageMaker as optional **serverless** backend"          | A **provisioned** endpoint on `ml.m5.xlarge` with network isolation and a dedicated rotating KMS key, gated off by default (`enable_sagemaker_endpoint = false`). (`sagemaker/main.tf` still says "serverless" in its docstring — wrong since the R6 change.) |
| "Multi-environment Terraform"                           | **No `environments/` directories.** Switching is via `var.environment` (default `production`) plus tfvars selection. `dev.auto.tfvars.json` auto-loads.                                                                                                       |

**Also worth recording:** the ALB HTTPS listener and its 443 security-group rule are wired but off by default (`enable_https = false`; a certificate ARN is required when enabled), so the listener is HTTP-only until HTTPS is switched on. RDS is a Multi-AZ **instance** standby (`aws_db_instance` with `multi_az = true`), not a Multi-AZ DB cluster — single endpoint, no reader endpoint. ElastiCache runs 2 clusters with Multi-AZ and automatic failover in production (1 cluster otherwise).

---

## CI/CD Pipeline

### CI — 10 parallel jobs

```mermaid
flowchart LR
    PUSH[push / PR] --> CI

    subgraph CI["CI · 10 parallel jobs · no needs:"]
        LINT[Lint & Format<br/>prettier + eslint + ruff]
        TS[TypeScript<br/>tsc --noEmit]
        FE[Frontend Tests<br/>Jest + coverage gates]
        SEC[Security Audit<br/>npm audit]
        RUST[Rust<br/>clippy -D warnings + cargo test]
        PY[Backend Tests<br/>pytest + 90% line gate]
        AF[Airflow DAG Tests<br/>25 tests + coverage]
        DOCKER[Docker Validation<br/>hadolint + compose config]
        IAC[IaC Security<br/>Checkov + tfsec]
        GLEAK[Secret Scan<br/>Gitleaks full history]
    end

    CI --> ALL{All pass?}
    AF --> CODECOV[(Codecov<br/>flags: backend · frontend · airflow)]
    PY --> CODECOV
    FE --> CODECOV
```

| Job            | Tools                                         | Key config                                                                           |
| -------------- | --------------------------------------------- | ------------------------------------------------------------------------------------ |
| Lint & Format  | Prettier, ESLint, ruff + ruff-format          | scoped to `backend/` and `frontend/src`                                              |
| TypeScript     | `tsc --noEmit`                                | root `tsconfig.json` covers the app                                                  |
| Frontend Tests | Jest + jest-expo                              | coverage gates `{branches:75, functions:80, lines:90, statements:80}`                |
| Security Audit | `npm audit --omit=dev --audit-level=critical` | **Blocking on criticals** (no `\|\| true`)                                           |
| Rust           | cargo + clippy                                | `cargo clippy --all-features -- -D warnings`, `cargo test`                           |
| Backend Tests  | pytest + xdist + cov                          | PG 18 + Redis 8.8 services, `--cov-fail-under=90`                                    |
| Airflow        | pytest + cov                                  | `airflow/coverage.rc`, uploads with `flags: airflow`                                 |
| Docker         | hadolint 2.12.0                               | `docker compose config --quiet`, lint every `Dockerfile*`                            |
| IaC            | Checkov + Trivy IaC                           | ⚠️ Trivy IaC runs with exit-code `0` — **does not block** (the other IaC steps gate) |
| Secrets        | Gitleaks                                      | `fetch-depth: 0` — scans full history                                                |

**Codecov** (`codecov.yml`): three flags (`backend`, `frontend`, `airflow`) but **only backend + frontend sit in the project status gate**. The `airflow` flag is deliberately excluded — `codecov.yml` itself admits the DAG source sits at ~28% coverage and would drag the headline number; there is no numeric coverage gate for Airflow. `target: auto`, `threshold: 1%`, `carryforward: false` so a failed run cannot inherit a previous good result.

**CodeQL** (`codeql.yml`): Mondays 10:00 UTC, plus push and PR. **Four languages** — javascript-typescript, python, rust, github-actions. The `security-extended` query suite runs **on the cron schedule only**; PRs get the default suite. All actions are **SHA-pinned** with the version in a trailing comment — the strongest supply-chain control in this repository.

### Deploy — 10 jobs across 7 dependency levels

The deploy workflow now defines **10 jobs**. I added the MLflow image build. The table below lists all 10.

```mermaid
flowchart LR
    SW[deploy-switch<br/>switched off while the OIDC deploy role is repaired<br/>always succeeds] --> W1[build-features-engine<br/>ARM64 wheel]
    SW --> W2[build-push-ml-training<br/>amd64 GPU image]
    SW --> W3[build-push-mlflow]

    W1 --> B1[build-push-backend]
    W1 --> B2[build-push-airflow]
    B1 --> S0[build-push-sagemaker]

    B1 & B2 & W2 & W3 & S0 --> SCAN[container-scan<br/>Trivy CRITICAL · 5-image matrix]
    SCAN --> PLAN[terraform-plan<br/>saves tfplan artifact · 7d retention]
    PLAN --> GATE{{environment: production<br/>manual approval}}
    GATE --> APPLY[terraform-apply<br/>applies the SAVED plan verbatim]
```

| Level | Job                                                                    | What it does                                                                                                                                                                                                              |
| ----- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | `deploy-switch`                                                        | converts the deploy gate — switched off while the OIDC deploy role is repaired — into a job output. It has no `if:` of its own, so it **always runs and always succeeds** — a green badge even when deploys are disabled. |
| 1     | `build-features-engine`, `build-push-ml-training`, `build-push-mlflow` | ARM64 Rust wheel; amd64 GPU training image (x86 because SageMaker GPU instances are x86); MLflow image                                                                                                                    |
| 2     | `build-push-backend`, `build-push-airflow`                             | both depend on the wheel                                                                                                                                                                                                  |
| 3     | `build-push-sagemaker`                                                 |                                                                                                                                                                                                                           |
| 4     | `container-scan`                                                       | **Trivy** CRITICAL-severity gate over a 5-image matrix. Trivy lives in `deploy.yml`, **not** `ci.yml` — so it runs on pushes to `main`, not on PRs.                                                                       |
| 5     | `terraform-plan`                                                       | saves a `tfplan` artifact with 7-day retention                                                                                                                                                                            |
| 6     | `terraform-apply`                                                      | `environment: production` manual approval, then applies **the saved plan** — never a fresh one                                                                                                                            |

**OIDC, no static keys.** `deploy.yml` and `eval.yml` both declare `permissions: {id-token: write, contents: read}`. All `configure-aws-credentials` calls use `role-to-assume: ${{ secrets.ECS_DEPLOY_ROLE_ARN }}`. **Zero access keys anywhere.** `ci.yml` declares a `permissions:` block pinning `contents: read` (and `pull-requests: read`).

> **The deploy pipeline is currently parked.** The OIDC role is dead — _"The web identity token provided could not be validated"_ — so `deploy-switch` is the mechanism keeping the badge green while the real work is skipped. Every job downstream is gated transitively: no `needs:` ever fails, therefore nothing runs.

**Dependency hygiene** (`.github/dependabot.yml`, 13 ecosystems): Mondays 09:00 Europe/London; minor/patch grouped, majors individual. Two documented special cases — Expo SDK pinning (20+ SDK-managed deps, with the regeneration command inline) and numpy ignored for `/backend/ml` because uv's first-index-wins cannot see the PyTorch CPU index.

> **Two dependency bumps never reached the manifest.** Dependabot commits for `pandas 2.3.3 → 3.0.6` and `optuna 4.9.0 → 5.0.0` moved **only `uv.lock`**. The declared floors are still `pandas>=2.3.0` and `optuna>=4.0.0`, which permit the old versions. The lockfile is correct; the constraints are not.

---

## Security Model

| Layer              | Mechanism                                                                      | Details                                                                                                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Authentication** | JWT access + refresh, bcrypt (12 rounds); **MCP OAuth 2.1 PKCE S256**          | Access TTL **30 min for both** REST and MCP; refresh 7 days; rotation with stolen-token revoke-all. `bcrypt` has an explicit **72-byte truncation guard** (`auth/utils.py:27-31`).                     |
| **Authorization**  | JWT `role` claim + per-resource ownership                                      | Admin endpoints via `require_admin`; ownership checked on every portfolio/transaction; MCP tools enforce `user_id` isolation and `portfolio_id` scoping per call                                       |
| **Secrets**        | AWS Secrets Manager + GitHub OIDC                                              | DB password, JWT secret, Redis auth, LangSmith key — injected at container start via ECS `secrets`, never plaintext env                                                                                |
| **Network**        | 3 tiers across 6 security groups                                               | ALB → ECS (8000) → RDS (5432) / Redis (6379); MLflow 5000 and Airflow reach RDS from their own groups. No public database.                                                                             |
| **Transport**      | TLS in transit                                                                 | ElastiCache transit encryption + AUTH token; EFS transit encryption on both Airflow volumes; SageMaker network isolation. The ALB HTTPS listener is wired but off by default (`enable_https = false`). |
| **WAF**            | Rate-limit + KnownBadInputs + CommonRuleSet                                    | 2000 req/5min per IP in production, 5000 otherwise, blocked from day one.                                                                                                                              |
| **Container**      | Non-root, multi-stage, `python:3.15-slim`                                      | Backend runs as `appuser`; there is **no frontend container** — the React Native app is a client binary, not a served artifact.                                                                        |
| **Client-side**    | AES encryption of receipt images at rest                                       | `utils/fileCrypto.ts` + `services/keyManager.ts`; key in SecureStore with `ALWAYS_THIS_DEVICE_ONLY`, in-memory cache as fallback; `node-forge` for the crypto                                          |
| **Rate limiting**  | slowapi, Redis-backed                                                          | login 20/min · default 100/min · agent 30/min · MCP 120/min. `in_memory_fallback_enabled=True`, so **rate limiting silently degrades to per-process** if Redis is down.                                |
| **Supply chain**   | SHA-pinned CodeQL actions · Gitleaks full history · Trivy · Checkov · hadolint | `.gitleaks.toml` allowlists a remediated GCP key by its exact commit SHA. `.trivyignore` waives 5 CVEs, each with a written non-exploitability rationale. ECR scan-on-push is on.                      |
| **Audit**          | structlog to CloudWatch                                                        | Request-ID correlated; per-service log groups; 9 CloudWatch alarms → SNS                                                                                                                               |
| **CI/CD**          | OIDC, plan-then-apply, environment approval                                    | Apply runs the reviewed plan artifact. Deploy role is scoped by an OIDC trust policy.                                                                                                                  |

> **OIDC trust policy — a real finding, documented rather than hidden.** The deploy role's trust policy has two OR'd statements. The first pins `repo:AhmedIkram05/stocklens:ref:refs/heads/main`. The second uses `repo:AhmedIkram05/stocklens:*` — a wildcard that matches **any ref**, including pull-request branches from forks. It was added because GitHub rewrites the OIDC subject under an `environment:` gate, but as written it is strictly broader than the first statement and substantially defeats the branch pinning. The correct fix is to pin the production environment subject (`repo:owner/repo:environment:production`) rather than `:*`.
>
> The deploy role itself carries 22 service wildcards on `Resource = "*"`, including `iam:*`. It is annotated in-repo as dev-only with seven checkov skips and the note _"scope per-resource in prod"_. That is an accurate self-assessment.

> **A committed credential was removed during this pass.** `app.json` carried a live OCR.Space API key in `extra`. Nothing in `frontend/src` read it — `ocrService.ts` takes the key as a function parameter — but it was committed and public. The `extra` block and the dead `expo-sqlite` dependency have both been removed. **Rotate that key on OCR.Space**: it remains in git history.

> **Scanner coverage is narrower than previously documented.** `pip-audit` and `cargo-audit` **do not exist** in this repository — not in CI, not in pre-commit. `npm audit --omit=dev --audit-level=critical` runs with no `|| true` and gates on criticals. tfsec does not run in CI at all. Trivy runs only on `main` pushes. The earlier claim of "pip-audit / npm-audit / cargo-audit in CI" was aspirational prose and has been removed.
>
> **Pre-commit** (`.pre-commit-config.yaml`, 12 hooks) mirrors the lint subset of CI: trailing whitespace, EOF fixer, YAML/JSON checks, **`detect-private-key`**, line endings, ruff + ruff-format (scoped to `backend/`), ESLint, Prettier, `terraform fmt`. It deliberately omits everything that needs a CI runner.

**Graceful-degradation caveats worth stating:** the MCP mount is wrapped in `try/except` at `main.py:262-263`, so an import failure logs a warning and the **entire MCP + OAuth + JWKS surface can vanish** with no startup error. And WebSocket handshakes are deliberately not rate limited, because slowapi has no WebSocket support.

---

## Known Gaps & Deliberate Ceilings

I recorded these so that a reviewer does not have to find them.

| Gap                                            | Status                                                                                                                                                                                                                                                                           |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Model metrics are not reproducible**         | The champion's MLflow run, `.optuna/best_hps.json`, and raw eval output were never committed. `metrics.json` is **TRANSCRIBED — NOT REGENERATED**: quote its figures only with that caveat — 53.17% directional accuracy (n = 2,221, chance 50%) and ~3.5% three-class accuracy. |
| **Single-split evaluation**                    | No walk-forward or multi-fold validation. Optuna selected hyperparameters on validation only (`ml/hpo.py` objective: smoothed validation directional accuracy), so the headline rests on a single test period.                                                                   |
| **Single committed model artifact**            | One `model.pt` is committed (`backend/model_artifacts/model.pt`); per-seed siblings referenced by the ensemble are not all present as committed artifacts.                                                                                                                       |
| **MLflow version**                             | Aligned at v3.18.0 local and production (local :5001/SQLite; production container :5000 with RDS metadata + S3 artifacts).                                                                                                                                                       |
| **Prod retraining env not wired**              | The ECS task def does not set `TRAINING_TICKERS` / `ML_OHLCV_YEARS`, so a prod run would fall back to 53 tickers / 6 years.                                                                                                                                                      |
| **`PREDICTION_MODEL_PATH` unmounted**          | Points at `/model_artifacts/champion/model.pt`, which no production task mounts.                                                                                                                                                                                                 |
| **No historical FX series**                    | GBP conversion uses today's rate. Corrects magnitude, not timing.                                                                                                                                                                                                                |
| **GraphQL drift check**                        | Enforced in CI: the `ci.yml` lint job regenerates `generated.ts` and fails on any diff (ADR-011).                                                                                                                                                                                |
| **GraphQL stream ceilings**                    | At-most-once per tick with no per-client backpressure; WS subscriptions are un-rate-limited (slowapi has no WS support).                                                                                                                                                         |
| **Prediction log is fire-and-forget**          | `prediction_logger.submit_prediction_log` queues onto a bounded executor and drops entries when saturated or shut down — logged rows can be lost silently.                                                                                                                       |
| **Receipt scan has no idempotency key**        | Re-scanning the same receipt relies only on the 24h LLM result cache; there is no idempotency key on the scan path.                                                                                                                                                              |
| **`seed_ohlcv` upsert mismatch**               | `backend/scripts/seed_ohlcv.py` uses `ON CONFLICT … DO UPDATE`, while the DAG docstring describes `ON CONFLICT DO NOTHING` — the docstring does not match the script.                                                                                                            |
| **Bedrock vision path has no retry**           | The cascade's vision call has no retry wrapper; a transient Bedrock failure falls through to the text-only/degraded path.                                                                                                                                                        |
| **Typed-document-strings not enabled**         | GraphQL operation _types_ are codegen'd; the two operation _documents_ are hand-duplicated literals.                                                                                                                                                                             |
| **Frontend branch coverage headroom**          | 77.1% against a 75% gate.                                                                                                                                                                                                                                                        |
| **No accessibility props on data-viz screens** | 75 a11y props across 20 source files — and **zero** on the six screens that convey values visually (Home, Summary, Benchmark, SectorExposure, DiversificationScore, portfolio/*).                                                                                                |
| **Rate limiting degrades silently**            | `in_memory_fallback_enabled=True` means a Redis outage removes cross-process rate limiting with no error.                                                                                                                                                                        |
| **`npm audit` gates; tfsec absent**            | `npm audit` fails on criticals (no `\|\| true`); tfsec is not in `ci.yml`. Trivy IaC is the non-blocking scanner (exit-code 0).                                                                                                                                                  |
| **`ci.yml` permissions**                       | Pinned: `contents: read` (and `pull-requests: read`) at workflow level.                                                                                                                                                                                                          |
| **Compose/Makefile machine paths**             | `ML_PYTHON ?= /tmp/ml_venv/bin/python` in the `Makefile` is overridable (`ML_PYTHON=...`); the default still assumes the author's local venv layout.                                                                                                                             |
| **Airflow dependency floors diverged**         | `airflow/Dockerfile` and `airflow/requirements.txt` disagree on 7 dependency floors, with the Dockerfile looser — so the production image can ship older providers than CI tests against.                                                                                        |
| **12 Airflow deprecation warnings**            | Operators and `BaseHook` are imported from deprecated module paths.                                                                                                                                                                                                              |
| **Rust no benchmark**                          | "Zero-cost" is a design description, not a measurement. No benchmark exists.                                                                                                                                                                                                     |
| **CI flake under coverage**                    | Integration suites exceed Jest's 5s default timeout on a loaded machine.                                                                                                                                                                                                         |
| **Deploy pipeline parked**                     | The OIDC role is dead. Every downstream job is gated off; the switch job keeps the badge green.                                                                                                                                                                                  |

---

## Project Structure

This is the layout as built. An earlier version of this section described a layout that did not match the repository. I verified every path below against the working tree. Route count (2026-12-10): 71 counted routes, 68 `@router` decorators (including 10 MCP/OAuth) plus 3 app-level health routes, across 13 `router.py` files.

```
StockLens/
├── backend/
│   ├── Dockerfile                    # 4-stage ARM64: rust-builder → wheel → builder → runtime
│   ├── pyproject.toml                # deps + pytest/cov config (fail_under=60 locally)
│   ├── alembic/versions/            # 13 revisions (0001–0011 + 2 autogenerated)
│   ├── src/
│   │   ├── main.py                   # app factory, router mounting, lifespan, MCP mount
│   │   ├── config.py                 # Pydantic Settings (env-driven, fail-fast .env guard)
│   │   ├── limiter.py                # shared slowapi Limiter (Redis-backed, in-memory fallback)
│   │   ├── type_aliases.py           # shared Decimal/Float aliases
│   │   ├── agent/                    # LangGraph ReAct agent + the 16-tool registry
│   │   ├── auth/                     # JWT (HS256), bcrypt, login/register/refresh/logout
│   │   ├── cache/                    # shared Redis pool/client
│   │   ├── cash_flows/               # deposits/withdrawals CRUD
│   │   ├── categories/               # spending categories + merchant map
│   │   ├── database/                 # asyncpg pool, migration runner, Table metadata
│   │   ├── drift/                    # PSI/KS/JSD service, Evidently reporter, REST router
│   │   ├── graphql/                  # schema.py, router.py, streaming.py (60s poller)
│   │   ├── holdings/                 # holdings CRUD (incl. *_gbp snapshot columns)
│   │   ├── market/                   # fx.py (GBP base), provider, quotes, ohlcv repo
│   │   ├── mcp/                      # server.py, auth.py (OAuth AS), tools_adapter.py
│   │   ├── performance/              # calculations.py (TWR, TE/IR), queries.py (shared read layer)
│   │   ├── portfolios/               # portfolio CRUD + nested holdings/transactions/cash-flows
│   │   ├── prediction/               # champion load, 5-seed ensemble, prediction logging
│   │   ├── receipts/                 # cascade, tesseract, ocr, merchant_match, cache
│   │   └── transactions/             # BUY/SELL + weighted-average cost basis
│   ├── ml/                           # training pipeline (separate package)
│   │   ├── config.py                 # every hyperparameter, single source of truth
│   │   ├── model.py                  # GlobalLSTM
│   │   ├── train.py                  # FocalLoss, optimiser, early stopping
│   │   ├── evaluate.py               # directional accuracy + real-return Sharpe
│   │   ├── features.py               # Rust shim, 13-of-19 selection, scale-free transforms
│   │   ├── hpo.py                    # Optuna (manual entry point — NOT in the DAG)
│   │   ├── pipeline.py               # end-to-end train → gate → publish
│   │   ├── promotion_stats.py        # paired McNemar gate + binomial fallback
│   │   ├── reference_distributions.py# canonical 17-feature list
│   │   ├── metrics.json              # committed results + provenance
│   │   └── features-engine/          # Rust PyO3 crate (13 modules, 12 exports, 25 tests)
│   ├── agent_eval/                   # golden dataset + LLM-judge experiment runner
│   ├── sagemaker/                    # serve.py + Dockerfile.sagemaker
│   ├── scripts/seed_ohlcv.py         # idempotent OHLCV ingest
│   └── tests/                        # 92 test_*.py files (recursive), 1,844 collected (165 MCP, 61 GraphQL)
├── frontend/
│   ├── src/
│   │   ├── navigation/AppNavigator.tsx  # root stack + 5 tabs + portfolio stack
│   │   ├── screens/                     # 19 screens
│   │   ├── components/                  # 36 components (incl. chat/ tool-result renderer)
│   │   ├── contexts/                    # AuthContext, ThemeContext
│   │   ├── hooks/                       # useDeviceAuth, useBreakpoint, useDecryptedImage
│   │   ├── services/                    # api.ts, agent.ts, keyManager.ts, ocrService.ts
│   │   ├── graphql/                     # .graphql docs, generated.ts, client, subscriptionClient
│   │   ├── utils/                       # fileCrypto.ts (AES at rest), responsive.ts
│   │   └── styles/theme.ts              # spacing, breakpoints, typography, shadows
│   ├── __tests__/                        # 82 test files
│   ├── jest.config.js                    # note: no coverageThreshold — gates live in CI
│   └── jest.setup.ts                     # 11 module mocks
├── airflow/
│   ├── dags/weekly_retraining.py       # one DAG, Mon 06:00 UTC, 5 numbered tasks (+ skip sink)
│   ├── dags/test_dag.py + conftest.py  # 25 tests (test_dag + test_handlers); conftest supplies Airflow Vars
│   ├── Dockerfile                       # 3-stage, builds the Rust wheel
│   ├── coverage.rc
│   └── docker-compose.yml               # 4 services (migrate, apiserver, scheduler, dag-processor)
├── terraform/
│   ├── main.tf                          # provider, backend, 14 module calls, 2 root resources
│   ├── variables.tf  locals.tf  outputs.tf
│   ├── dev.auto.tfvars.json             # auto-loaded dev overrides
│   ├── modules/                         # vpc, network, secrets, s3, database, cache, iam,
│   │                                    # compute, mlflow, airflow, waf, monitoring, sagemaker, budgets
│   └── scripts/bootstrap-state.sh       # S3 bucket only (native lockfile — no DDB table)
├── .github/
│   ├── workflows/                       # ci.yml (10 jobs) · deploy.yml (10 jobs) ·
│   │                                    # codeql.yml (4 langs) · eval.yml (agent eval)
│   ├── dependabot.yml                   # 13 ecosystems
│   ├── codecov.yml
│   └── codecov.yml · .gitleaks.toml · .trivyignore · .hadolint.yaml
├── assets/
│   ├── demos/                           # 21 assets: 7 PNG, 2 GIF, 12 MP4
│   ├── Wireframes/                      # 15 PNGs
│   ├── Design Proposal.pdf
│   └── Project Report.pdf
├── docs/
│   ├── deep-dives.md                    # this file
│   ├── CONTEXT.md                       # normative domain glossary
│   ├── TRACKER.md                       # phase/feature tracker with rationale
│   ├── MASTER_PLAN.md  mcp.md  currency_handling_plan.md
│   ├── adr/                             # 11 records (001–011)
│   └── mcp-evidence/inspector.log       # live MCP Inspector transcript
├── docker-compose.yml                   # 7 services (4 always-on, 2 profiles)
├── Makefile                             # 13 backend/ML targets (no frontend targets)
├── package.json                         # ALL frontend deps + scripts live here
├── codegen.yml
├── schema.graphql                      # committed SDL, codegen source
├── app.json                             # Expo config
└── .pre-commit-config.yaml              # 12 hooks
```

> **Two structural facts that surprise people.** There is **no `frontend/package.json`** — every frontend dependency and script lives in the root `package.json`, so you run `npm install && npm start` from the repo root, not from `frontend/`. And there is **no frontend container**; the React Native app is a client binary, so no `frontend/Dockerfile` exists. Frontend stack (root `package.json`): Expo ~54.0.38, React Native 0.81.5, React 19.1.0, TypeScript ~5.9.2.

---

MIT licensed — © 2026 Ahmed Ikram.
