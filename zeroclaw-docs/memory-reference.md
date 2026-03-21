# Memory System Reference

**Audience:** Users, operators, and contributors.
**Scope:** Memory backends, configuration, embedding pipeline, knowledge graph, CLI commands, and tuning.
**Last refreshed:** March 21, 2026.

---

## Memory System Overview

ZeroClaw's memory system is a **pluggable persistence layer** for everything the agent learns and is told. It provides:

- **Episodic memory** — conversation context and session history
- **Semantic memory** — facts, preferences, and long-term knowledge
- **Procedural memory** — "how to" patterns extracted from tool-calling sessions (backends that support it)

Memory is loaded into the system prompt at the start of each agent turn (via `src/agent/memory_loader.rs`) and stored automatically after turns that include user messages longer than 20 characters.

### What Gets Stored

| Source | Category | When |
|---|---|---|
| Long user messages (>20 chars) | `daily` | Automatically after each turn |
| Explicit `memory_store` tool calls | User-defined | When LLM or user invokes the tool |
| SOP execution trace | `conversation` | After SOP steps |
| Procedural patterns (tool-calling history) | Backend-specific | On `store_procedural()` |

### Retrieval Model

Memory entries are retrieved by:
1. **Keyword search** — all backends support this (SQLite `LIKE`, markdown scan, etc.)
2. **Semantic search** — backends with vector support (Lucid + Qdrant, PostgreSQL + pgvector) retrieve by cosine similarity
3. **Key lookup** — direct fetch by key via `Memory::get()`
4. **Category/session filter** — scoped listing via `Memory::list()`

---

## Backend Comparison

| Backend | Module | Storage | Semantic Search | Recommended For |
|---|---|---|---|---|
| **Lucid** | `src/memory/lucid.rs` | Local SQLite + optional vector | Yes (with embeddings) | Default — best balance of performance and features |
| **SQLite** | `src/memory/sqlite.rs` | Local SQLite file | No (keyword only) | Low-resource devices, no embeddings needed |
| **Markdown** | `src/memory/markdown.rs` | Local `.md` files | No (keyword scan) | Humans who want to read/edit memory directly |
| **PostgreSQL** | `src/memory/postgres.rs` | Remote PostgreSQL | Optional (pgvector) | Multi-instance deployments, shared memory |
| **Qdrant** | `src/memory/qdrant.rs` | Remote Qdrant | Yes (native vector DB) | High-volume semantic search, large knowledge bases |
| **Mem0** | `src/memory/mem0.rs` | Remote Mem0 REST API | Yes (cloud-managed) | Managed memory without local infrastructure |
| **None** | `src/memory/none.rs` | No storage | No | Stateless mode, testing |

---

## Backend Configuration

Set the backend in `config.toml`:

```toml
[memory]
backend = "lucid"   # lucid | sqlite | markdown | postgres | qdrant | mem0 | none
```

### Lucid (recommended default)

Lucid is a hybrid backend: local SQLite for storage + an optional vector layer for semantic search.

```toml
[memory]
backend = "lucid"

# Optional: enable semantic search with embeddings
[memory.embeddings]
provider = "ollama"         # ollama | openai | fastembed | none
model = "nomic-embed-text"  # embedding model
```

### SQLite

```toml
[memory]
backend = "sqlite"
# Database is stored at: ~/.zeroclaw/memory/memory.db
```

### Markdown

```toml
[memory]
backend = "markdown"
# Files stored at: ~/.zeroclaw/memory/<category>/<key>.md
```

Memory entries are stored as plain markdown files. You can read, edit, and delete them directly with any text editor.

### PostgreSQL

```toml
[memory]
backend = "postgres"

[memory.postgres]
connection_string = "postgresql://user:pass@localhost/zeroclaw"
# or set env var: ZEROCLAW_MEMORY_POSTGRES_URL
```

Requires `memory-postgres` feature flag at build time. For semantic search, install the `pgvector` extension in PostgreSQL and set `[memory.embeddings]`.

### Qdrant

```toml
[memory]
backend = "qdrant"

[memory.qdrant]
url = "http://localhost:6333"
collection = "zeroclaw_memory"
# or set env var: ZEROCLAW_MEMORY_QDRANT_URL
```

Qdrant is a dedicated vector database — ideal for large knowledge bases requiring fast semantic retrieval. Stores entries as vectors with JSON payload.

### Mem0

```toml
[memory]
backend = "mem0"

[memory.mem0]
api_url = "https://api.mem0.ai"
api_key = "m0-..."
# or set env var: MEM0_API_KEY
```

Mem0 is a managed memory REST API. The agent automatically stores and retrieves memories via HTTP — no local storage or infrastructure required.

### None

```toml
[memory]
backend = "none"
```

Disables all memory persistence. The agent runs statelessly — useful for testing, privacy-sensitive contexts, or when memory is provided entirely through the system prompt.

---

## Embedding Pipeline

Embeddings are numerical vector representations of text that enable **semantic similarity search** — finding memories that are conceptually related, not just keyword-matching.

### How It Works

```
Text content
     │
     ▼
┌─────────────────────┐
│  Chunker             │  splits long text into overlapping segments
│  (src/memory/       │  (chunk size and overlap configurable)
│   chunker.rs)       │
└─────────┬───────────┘
          │ text chunks
          ▼
┌─────────────────────┐
│  Embedding Provider │  converts each chunk to a float vector
│  (embeddings.rs)    │
└─────────┬───────────┘
          │ Vec<f32> per chunk
          ▼
┌─────────────────────┐
│  Vector Store        │  indexed for cosine similarity search
│  (vector.rs /       │  (local or remote depending on backend)
│   qdrant.rs)        │
└─────────────────────┘
```

### Embedding Providers

| Provider | Config value | Notes |
|---|---|---|
| Ollama | `ollama` | Runs locally, no API key needed. Use `nomic-embed-text` or `mxbai-embed-large`. |
| OpenAI | `openai` | `text-embedding-3-small` (default), high quality, requires API key |
| FastEmbed | `fastembed` | In-process Rust embeddings, no external service needed |
| None | `none` | Disables semantic search, falls back to keyword-only |

```toml
[memory.embeddings]
provider = "ollama"
model = "nomic-embed-text"
# or
provider = "openai"
model = "text-embedding-3-small"
api_key = "sk-..."  # or env var OPENAI_API_KEY
```

### Chunking Strategy

Long texts are split before embedding. Chunking parameters:

```toml
[memory.chunking]
chunk_size = 512      # Characters per chunk
overlap = 64          # Overlap between consecutive chunks
```

Overlapping chunks prevent important information from being lost at chunk boundaries.

---

## Knowledge Graph

ZeroClaw maintains an optional knowledge graph (`src/memory/knowledge_graph.rs`) for **entity relationship tracking**.

The knowledge graph extracts:
- **Named entities** — people, places, projects, products
- **Relationships** — how entities relate to each other
- **Attributes** — properties of entities

This enables the agent to answer questions like "What projects is Alice working on?" or "What tools does the auth system use?" by traversing relationships rather than just keyword searching.

The knowledge graph is stored alongside the main memory backend and is populated automatically when storing entries in the `core` category.

---

## Response Cache

The response cache (`src/memory/response_cache.rs`) short-circuits repeated LLM calls:

- Caches LLM responses keyed by (provider, model, prompt hash)
- Configurable TTL (default: none — cache indefinitely until cleared)
- Significant cost savings for repeated identical queries (e.g. cron-triggered status checks)

```toml
[memory.response_cache]
enabled = true
ttl_seconds = 3600   # Cache for 1 hour (0 = no expiry)
max_entries = 1000
```

---

## Memory Hygiene

Over time, memory accumulates stale or duplicate entries. The hygiene system (`src/memory/hygiene.rs`) manages this:

### Consolidation

`src/memory/consolidation.rs` merges related entries:
- Deduplicates near-identical content (cosine similarity > threshold)
- Merges daily session entries into a weekly summary
- Archives old conversation entries beyond the retention window

Consolidation runs as a background task (if enabled) or can be triggered manually:

```bash
zeroclaw memory consolidate
```

### Manual Cleanup

```bash
# List all memories
zeroclaw memory list

# List by category
zeroclaw memory list --category core

# Get specific entry
zeroclaw memory get <key>

# Delete specific entry
zeroclaw memory clear --key <key>

# Delete by category
zeroclaw memory clear --category daily

# Delete all memories (irreversible!)
zeroclaw memory clear

# View statistics
zeroclaw memory stats
```

---

## Memory Categories

| Category | String | Use |
|---|---|---|
| `Core` | `"core"` | Long-term facts, preferences, key decisions — always loaded into prompt |
| `Daily` | `"daily"` | Daily session logs — loaded for recent sessions only |
| `Conversation` | `"conversation"` | Per-conversation context — session-scoped |
| `Custom(name)` | `"<name>"` | User-defined categories for domain-specific knowledge |

The agent prompt builder (`memory_loader.rs`) preferentially loads `core` memories and supplements with `daily` entries from recent sessions within token budget.

---

## Snapshot and Export

The snapshot module (`src/memory/snapshot.rs`) exports memory to portable formats:

```bash
# Export all memories to JSON
zeroclaw memory export --format json --output memory-backup.json

# Export to markdown (human-readable)
zeroclaw memory export --format markdown --output memory-export/
```

---

## Memory Trait Reference

Implementing a custom memory backend requires implementing the `Memory` trait (`src/memory/traits.rs`):

```rust
pub trait Memory: Send + Sync {
    fn name(&self) -> &str;

    async fn store(
        &self, key: &str, content: &str,
        category: MemoryCategory, session_id: Option<&str>,
    ) -> anyhow::Result<()>;

    async fn recall(
        &self, query: &str, limit: usize,
        session_id: Option<&str>,
    ) -> anyhow::Result<Vec<MemoryEntry>>;

    async fn get(&self, key: &str) -> anyhow::Result<Option<MemoryEntry>>;

    async fn list(
        &self, category: Option<&MemoryCategory>,
        session_id: Option<&str>,
    ) -> anyhow::Result<Vec<MemoryEntry>>;

    async fn forget(&self, key: &str) -> anyhow::Result<bool>;
    async fn count(&self) -> anyhow::Result<usize>;
    async fn health_check(&self) -> bool;

    // Optional — override for procedural memory extraction:
    async fn store_procedural(
        &self, messages: &[ProceduralMessage],
        session_id: Option<&str>,
    ) -> anyhow::Result<()>;
}
```

`MemoryEntry` fields:

```rust
pub struct MemoryEntry {
    pub id: String,            // UUID
    pub key: String,           // User-defined key
    pub content: String,       // Stored text
    pub category: MemoryCategory,
    pub timestamp: String,     // ISO 8601
    pub session_id: Option<String>,
    pub score: Option<f64>,    // Similarity score (semantic search only)
}
```

---

## Performance Tuning

### Reducing Prompt Token Usage

Memory injection can consume significant context window. Tune with:

```toml
[agent]
memory_max_tokens = 1000      # Max tokens for memory injection per turn
memory_recall_limit = 5       # Max entries recalled per query
```

### Improving Recall Quality

For semantic backends, ensure embedding model choice matches your use case:
- Short-form retrieval (facts, preferences): `nomic-embed-text`, `text-embedding-3-small`
- Long-form document retrieval: `mxbai-embed-large`, `text-embedding-3-large`

### Backend Selection by Hardware

| Hardware | Recommended Backend |
|---|---|
| Raspberry Pi Zero / <512MB RAM | `sqlite` with `embeddings = "none"` |
| Raspberry Pi 4 / 2-4GB RAM | `lucid` with `embeddings = "fastembed"` |
| Desktop / 8GB+ RAM | `lucid` with `embeddings = "ollama"` |
| Server / multi-instance | `postgres` or `qdrant` |
| Zero infrastructure preference | `mem0` |

---

## Related Docs

- [architecture/overview.md](../architecture/overview.md) — How memory fits into the agent loop
- [tools-reference.md](tools-reference.md) — `memory_store`, `memory_recall`, `memory_forget` tools
- [config-reference.md](api/config-reference.md) — All `[memory]` config keys
- [contributing/extension-guide.md](../contributing/extension-guide.md) — Implementing a custom memory backend
