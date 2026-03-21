# ZeroClaw Architecture Overview

**Audience:** Contributors, security reviewers, and developers extending ZeroClaw.
**Scope:** Runtime architecture, component responsibilities, data flow, and extension model.
**Last refreshed:** March 21, 2026.

---

## What Is ZeroClaw?

ZeroClaw is a **Rust-first autonomous agent runtime** built on three principles:

- **Zero overhead** — runs on $10 hardware with <5 MB RAM via a single static binary
- **Zero compromise** — no feature-gating behind SaaS tiers; full capability on-device
- **100% agnostic** — pluggable LLM providers, messaging channels, memory backends, and sandboxes

It runs a personal AI assistant that connects to the channels you already use (Telegram, Discord, Slack, email, WhatsApp, etc.), executes tools on your behalf, stores knowledge locally, and enforces a configurable security policy for every action it takes.

---

## High-Level Component Map

```
┌─────────────────────────────────────────────────────────────────┐
│                        ZeroClaw Process                         │
│                                                                 │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌────────────┐  │
│  │ Channels │   │ Gateway  │   │   CLI    │   │    Cron    │  │
│  │(25+ bots)│   │(HTTP/WS) │   │(direct) │   │ Scheduler  │  │
│  └────┬─────┘   └────┬─────┘   └────┬─────┘   └─────┬──────┘  │
│       │              │              │               │           │
│       └──────────────┴──────────────┴───────────────┘           │
│                              │                                   │
│                    ┌─────────▼─────────┐                        │
│                    │   Agent Loop      │                        │
│                    │  (orchestrator)   │                        │
│                    └─────────┬─────────┘                        │
│                    ┌─────────┴─────────┐                        │
│          ┌─────────┴──────┐   ┌────────┴─────────┐             │
│          │   Providers    │   │     Tools         │             │
│          │  (50+ LLMs)    │   │   (60+ built-in)  │             │
│          └────────────────┘   └─────────┬─────────┘             │
│                                         │                        │
│          ┌─────────────────────────────┴────┐                   │
│          │   Memory │ Security │ Observability│                  │
│          └──────────────────────────────────┘                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Component Descriptions

### Agent (`src/agent/`)

The orchestration core. Receives a `ChannelMessage` (or direct CLI input) and runs a **multi-turn tool-use loop** until the LLM produces a final answer with no pending tool calls.

Key files:
| File | Responsibility |
|---|---|
| `agent.rs` | `AgentBuilder` — assembles all subsystems into a runnable agent |
| `loop_.rs` | `run_agent_loop()` — the message-processing event loop |
| `dispatcher.rs` | Routes tool calls from LLM responses to concrete tool impls |
| `classifier.rs` | Classifies inbound messages for context loading |
| `prompt.rs` | Builds the system prompt from config, memory, and skills |
| `memory_loader.rs` | Fetches relevant memory entries for prompt injection |

The loop enforces a hard cap (`DEFAULT_MAX_TOOL_ITERATIONS = 10`) on tool-use iterations per turn to prevent runaway chains.

### Channels (`src/channels/`)

Messaging platform integrations. Each channel implements the `Channel` trait and runs an independent Tokio task calling `listen()`, forwarding received messages over an `mpsc::Sender<ChannelMessage>` to the agent loop.

Supported channels (25+): Telegram, Discord, Slack, WhatsApp (WATI, wa-rs), Matrix, Signal, Email (IMAP/SMTP), IRC, Lark/Feishu, DingTalk, QQ, Mattermost, Nextcloud Talk, Notion, Reddit, LinkedIn, Twitter/X, Bluesky, Nostr, iMessage, MQTT, Linq, ClawdTalk, WebHook.

### Providers (`src/providers/`)

LLM backend integrations. Each provider implements the `Provider` trait. The `ReliableProvider` wrapper adds **fallback chains** — if the primary provider fails, it transparently retries on the next configured provider.

Supported providers (15+): OpenAI, Anthropic, Gemini, Ollama, OpenRouter, GLM/Z.AI, Moonshot, Qwen, Mistral, DeepSeek, Groq, Bedrock, Cohere, Together, Fireworks, Perplexity, Telnyx, Azure OpenAI, GitHub Copilot, OpenAI Codex, and any OpenAI-compatible endpoint.

### Tools (`src/tools/`)

The agent's capability surface. Every tool implements the `Tool` trait. Tools are registered in a factory and selected by the LLM via JSON function-calling. Each tool execution passes through the `SecurityPolicy` before running.

See [tools-reference.md](tools-reference.md) for the full catalog.

### Memory (`src/memory/`)

Pluggable knowledge persistence. Backends implement the `Memory` trait with a unified store/recall/forget interface. The `Lucid` backend is the recommended default — a hybrid local SQLite + optional vector search layer.

See [memory-reference.md](memory-reference.md) for backend details.

### Security (`src/security/`)

Defense-in-depth policy enforcement. Controls:
- **Autonomy levels**: `ReadOnly`, `Supervised` (default), `Full`
- **Workspace boundary**: all file operations confined to `~/.zeroclaw/workspace`
- **Command allowlist**: shell commands gated by pattern matching
- **Pairing guards**: authentication for DM-based channels
- **Encrypted secrets**: credential store using ChaCha20-Poly1305
- **Sandbox backends**: Docker, Firejail, Bubblewrap, Landlock for process isolation
- **Prompt injection defense** (`prompt_guard.rs`)
- **Sensitive data leak detection** (`leak_detector.rs`)
- **Emergency stop** (`estop`) with multi-level granularity and OTP-gated resume

### Gateway (`src/gateway/`)

An Axum-based HTTP + WebSocket server that exposes:
- Webhook endpoints for inbound channel messages
- REST API for chat, config, providers, models
- WebSocket for real-time bidirectional communication
- SSE for streaming agent responses
- Pairing protocol for client authentication
- Web dashboard (static SvelteKit build)

### Configuration (`src/config/`)

TOML-based configuration with JSON Schema generation (`zeroclaw config`). All credential fields can be overridden via environment variables. The workspace is isolated to `~/.zeroclaw/` by default.

### Observability (`src/observability/`)

- **Prometheus metrics** (optional feature flag `observability-prometheus`)
- **OpenTelemetry** traces (optional feature flag `observability-otel`)
- **Runtime trace** — per-turn logs of tool calls, model requests, and token usage
- Structured logging via `tracing` with configurable log levels

---

## Key Trait Interfaces

ZeroClaw is extended by implementing traits. The extension points are defined in `**/traits.rs` files:

### `Tool` — `src/tools/traits.rs`

```rust
pub trait Tool: Send + Sync {
    fn name(&self) -> &str;
    fn description(&self) -> &str;
    fn parameters_schema(&self) -> serde_json::Value;
    async fn execute(&self, args: serde_json::Value) -> anyhow::Result<ToolResult>;

    // Derived — do not override:
    fn spec(&self) -> ToolSpec { ... }
}
```

### `Channel` — `src/channels/traits.rs`

```rust
pub trait Channel: Send + Sync {
    fn name(&self) -> &str;
    async fn send(&self, message: &SendMessage) -> anyhow::Result<()>;
    async fn listen(&self, tx: mpsc::Sender<ChannelMessage>) -> anyhow::Result<()>;

    // Default implementations (override as needed):
    async fn health_check(&self) -> bool;
    async fn start_typing(&self, recipient: &str) -> anyhow::Result<()>;
    async fn stop_typing(&self, recipient: &str) -> anyhow::Result<()>;
    fn supports_draft_updates(&self) -> bool;
    async fn send_draft(&self, message: &SendMessage) -> anyhow::Result<Option<String>>;
    async fn update_draft(&self, recipient: &str, msg_id: &str, text: &str) -> anyhow::Result<()>;
    async fn finalize_draft(&self, recipient: &str, msg_id: &str, text: &str) -> anyhow::Result<()>;
    async fn cancel_draft(&self, recipient: &str, msg_id: &str) -> anyhow::Result<()>;
    async fn add_reaction(&self, channel_id: &str, msg_id: &str, emoji: &str) -> anyhow::Result<()>;
    async fn remove_reaction(&self, channel_id: &str, msg_id: &str, emoji: &str) -> anyhow::Result<()>;
    async fn pin_message(&self, channel_id: &str, msg_id: &str) -> anyhow::Result<()>;
    async fn unpin_message(&self, channel_id: &str, msg_id: &str) -> anyhow::Result<()>;
}
```

### `Provider` — `src/providers/traits.rs`

```rust
pub trait Provider: Send + Sync {
    // Required:
    async fn chat_with_system(
        &self, system_prompt: Option<&str>, message: &str,
        model: &str, temperature: f64,
    ) -> anyhow::Result<String>;

    // Optional (override to declare native capabilities):
    fn capabilities(&self) -> ProviderCapabilities;
    fn convert_tools(&self, tools: &[ToolSpec]) -> ToolsPayload;
    async fn chat(&self, request: ChatRequest<'_>, model: &str, temperature: f64)
        -> anyhow::Result<ChatResponse>;
    async fn chat_with_tools(&self, messages: &[ChatMessage], tools: &[Value],
        model: &str, temperature: f64) -> anyhow::Result<ChatResponse>;
    fn supports_streaming(&self) -> bool;
    fn stream_chat_with_system(...) -> BoxStream<StreamResult<StreamChunk>>;
    async fn warmup(&self) -> anyhow::Result<()>;
}
```

Providers declare capabilities via `ProviderCapabilities { native_tool_calling, vision, prompt_caching }`. Providers without native tool calling receive tool definitions as text injected into the system prompt (prompt-guided fallback).

### `Memory` — `src/memory/traits.rs`

```rust
pub trait Memory: Send + Sync {
    fn name(&self) -> &str;
    async fn store(&self, key: &str, content: &str, category: MemoryCategory,
        session_id: Option<&str>) -> anyhow::Result<()>;
    async fn recall(&self, query: &str, limit: usize,
        session_id: Option<&str>) -> anyhow::Result<Vec<MemoryEntry>>;
    async fn get(&self, key: &str) -> anyhow::Result<Option<MemoryEntry>>;
    async fn list(&self, category: Option<&MemoryCategory>,
        session_id: Option<&str>) -> anyhow::Result<Vec<MemoryEntry>>;
    async fn forget(&self, key: &str) -> anyhow::Result<bool>;
    async fn count(&self) -> anyhow::Result<usize>;
    async fn health_check(&self) -> bool;
    async fn store_procedural(&self, messages: &[ProceduralMessage],
        session_id: Option<&str>) -> anyhow::Result<()>;
}
```

Other traits: `Observer` (`src/observability/traits.rs`), `RuntimeAdapter` (`src/runtime/traits.rs`), `Peripheral` (`src/peripherals/traits.rs`).

---

## Message Lifecycle

This is the complete path of a message from a user typing in Telegram to the agent's reply being sent back.

```
User types in Telegram
        │
        ▼
┌───────────────────┐
│  Channel::listen()│  (runs in dedicated Tokio task)
│  (telegram.rs)    │
└────────┬──────────┘
         │ ChannelMessage { id, sender, content, channel, thread_ts, ... }
         │
         ▼
┌────────────────────┐
│  mpsc::Sender      │  (buffered async channel — all channels funnel here)
└────────┬───────────┘
         │
         ▼
┌─────────────────────────────┐
│     Agent Loop (loop_.rs)   │
│                             │
│  1. Check estop / pairing   │  ← Security gate
│  2. Load memory context     │  ← memory_loader.rs
│  3. Classify message        │  ← classifier.rs
│  4. Build system prompt     │  ← prompt.rs
│  5. Inject memory excerpts  │
│  6. Send to Provider        │  ← Provider::chat()
│     with tool specs         │
│                             │
│  ┌──────────────────────┐   │
│  │  Tool-use loop       │   │  (up to 10 iterations)
│  │                      │   │
│  │  LLM response has    │   │
│  │  tool_calls?         │   │
│  │       │ YES          │   │
│  │       ▼              │   │
│  │  Dispatcher          │   │  ← dispatcher.rs
│  │  → SecurityPolicy    │   │  ← Workspace check, autonomy level
│  │  → Tool::execute()   │   │  ← Concrete tool impl
│  │  → ToolResult        │   │
│  │       │              │   │
│  │  Append to history   │   │
│  │  Re-send to LLM      │   │
│  │       │ NO tool calls │   │
│  │       ▼              │   │
│  │  Final text response │   │
│  └──────────────────────┘   │
│                             │
│  7. Auto-save to memory     │  (if message > 20 chars)
│  8. Log to observability    │
└─────────────┬───────────────┘
              │ Final response text
              ▼
┌──────────────────────┐
│  Channel::send()     │  (threading preserved via thread_ts)
│  (telegram.rs)       │
└──────────────────────┘
              │
              ▼
     User sees reply in Telegram
```

---

## Tokio Task Topology

When running as a daemon (`zeroclaw daemon`), the following long-running Tokio tasks are spawned:

```
main task
  ├── gateway task          → axum HTTP server (webhook, REST, WebSocket, SSE)
  ├── channel task (N)      → one per configured channel, each runs Channel::listen()
  ├── agent loop task       → processes messages from all channel mpsc receivers
  ├── cron scheduler task   → triggers scheduled messages as ChannelMessages
  ├── heartbeat task        → periodic health checks
  └── observability task    → metrics collection and export
```

All tasks communicate via `tokio::sync::mpsc` channels. Cancellation uses `tokio_util::sync::CancellationToken`.

---

## Workspace Isolation Model

All agent-initiated file operations are confined to the workspace directory (default: `~/.zeroclaw/workspace`):

```
~/.zeroclaw/
├── config.toml          ← Main configuration
├── workspace/           ← Agent's working directory (all file tools operate here)
│   └── ...              ← Agent-created files
├── memory/              ← Memory backend storage (SQLite, markdown files, etc.)
├── secrets/             ← Encrypted credential store
├── logs/                ← Audit and runtime logs
└── skills/              ← Custom skill definitions
```

**Path validation** happens in `src/security/workspace_boundary.rs`:
1. Resolve symlinks to real paths
2. Check the resolved path is under `workspace/`
3. Check against `forbidden_paths` list (e.g., `/etc`, `~/.ssh`)
4. Reject path traversal sequences (`../`)

Any tool that reads or writes files calls into this validation layer before proceeding.

---

## Security Architecture (Defense in Depth)

```
User message arrives
        │
        ▼
  [Pairing Guard]          ← Is this sender paired/authorized?
        │
        ▼
  [Autonomy Level]         ← ReadOnly? Supervised? Full?
        │
        ▼
  [Workspace Boundary]     ← Is the path within workspace?
        │
        ▼
  [Command Allowlist]      ← Is this shell command permitted?
        │
        ▼
  [Rate Limiting]          ← Within actions-per-hour limit?
        │
        ▼
  [Prompt Guard]           ← Is this prompt injection?
        │
        ▼
  [Sandbox Backend]        ← Docker / Firejail / Bubblewrap / Landlock
        │
        ▼
  [Audit Logger]           ← Every decision is recorded
```

---

## Build Architecture

ZeroClaw uses **Cargo feature flags** to produce minimal builds:

```toml
# Minimal build (no optional features)
cargo build --release

# Full build with all channels and observability
cargo build --release --all-features

# Custom build
cargo build --release --features "channel-matrix,observability-prometheus,rag-pdf"
```

Key feature flags:
| Flag | Enables |
|---|---|
| `channel-matrix` | Matrix/Element E2EE channel |
| `channel-lark` | Lark / Feishu channels (requires protobuf) |
| `hardware` | USB enumeration and serial port support |
| `memory-postgres` | PostgreSQL memory backend |
| `observability-prometheus` | Prometheus metrics endpoint |
| `observability-otel` | OpenTelemetry trace export |
| `browser-native` | Fantoccini-based browser automation |
| `sandbox-landlock` | Linux Landlock LSM sandboxing |
| `rag-pdf` | PDF text extraction for RAG |
| `whatsapp-web` | WhatsApp Web client (wa-rs) |
| `plugins-wasm` | WASM plugin system (extism) |
| `probe` | STM32 probe-rs memory access |

The `build.rs` build script compiles the frontend SvelteKit dashboard and embeds it in the binary at build time.

---

## Related Docs

- [tools-reference.md](tools-reference.md) — All tools with descriptions and parameters
- [memory-reference.md](memory-reference.md) — Memory backend comparison and configuration
- [extension-guide.md](../contributing/extension-guide.md) — How to add channels, providers, tools
- [config-reference.md](../reference/api/config-reference.md) — All configuration keys
- [agnostic-security.md](../security/agnostic-security.md) — Security design and roadmap
- [hardware-peripherals-design.md](../hardware/hardware-peripherals-design.md) — Hardware integration architecture
