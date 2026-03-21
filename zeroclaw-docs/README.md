# ZeroClaw Documentation

Detailed reference documentation for [ZeroClaw](https://github.com/zeroclaw-labs/zeroclaw) — a Rust-first personal AI assistant runtime.

## Documents

| File | Description |
|---|---|
| [architecture-overview.md](architecture-overview.md) | System architecture, components, trait interfaces, message lifecycle, Tokio task topology, workspace isolation, security model |
| [tools-reference.md](tools-reference.md) | All 60+ built-in tools with descriptions, parameters, and security tiers |
| [memory-reference.md](memory-reference.md) | Memory backends (SQLite, Lucid, Markdown, PostgreSQL, Qdrant, Mem0), embedding pipeline, knowledge graph, hygiene |
| [extension-guide.md](extension-guide.md) | Step-by-step playbooks for adding new providers, channels, tools, memory backends, and sandbox backends |

## Quick Navigation

- **Understanding ZeroClaw** → [architecture-overview.md](architecture-overview.md)
- **What can the agent do?** → [tools-reference.md](tools-reference.md)
- **Configuring memory/storage** → [memory-reference.md](memory-reference.md)
- **Extending ZeroClaw** → [extension-guide.md](extension-guide.md)
