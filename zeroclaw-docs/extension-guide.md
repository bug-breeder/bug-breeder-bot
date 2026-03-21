# Extension Developer Guide

**Audience:** Contributors adding new channels, providers, tools, memory backends, or sandbox backends.
**Scope:** Step-by-step playbooks for each extension type, with code examples and CI requirements.
**Last refreshed:** March 21, 2026.

---

## Overview: Trait-Based Extension Model

ZeroClaw is extended by implementing **traits** and registering implementations in factory functions. No fork or recompilation of other modules is needed — just implement the trait, register it, and the runtime wires it up automatically.

Extension points and their files:

| What to extend | Trait | Definition | Factory / registration |
|---|---|---|---|
| LLM provider | `Provider` | `src/providers/traits.rs` | `src/providers/mod.rs` |
| Messaging channel | `Channel` | `src/channels/traits.rs` | `src/channels/mod.rs` |
| Agent tool | `Tool` | `src/tools/traits.rs` | `src/tools/mod.rs` |
| Memory backend | `Memory` | `src/memory/traits.rs` | `src/memory/mod.rs` |
| Sandbox backend | `Sandbox` | `src/security/sandbox/traits.rs` | `src/security/sandbox/detect.rs` |
| Hardware board | `Peripheral` | `src/peripherals/traits.rs` | `src/peripherals/mod.rs` |
| Observability | `Observer` | `src/observability/traits.rs` | `src/observability/mod.rs` |

---

## Before You Start

1. **Read before writing** — inspect the existing module, factory wiring, and adjacent tests first.
2. **One concern per PR** — don't mix feature + refactor + infra changes.
3. **Minimal patch** — no speculative abstractions or config keys without concrete use.
4. **Risk tier classification** — tools and security modules are Track C (high risk), see [pr-workflow.md](pr-workflow.md).

---

## Adding a New Provider

A provider wraps an LLM API. The minimum implementation is `chat_with_system()`. Override additional methods to unlock native tool calling, streaming, and vision.

### Step 1: Create the provider module

Create `src/providers/myprovider.rs`:

```rust
use crate::providers::traits::{
    ChatMessage, ChatResponse, Provider, ProviderCapabilities, ToolSpec, ToolsPayload,
};
use async_trait::async_trait;
use reqwest::Client;
use serde_json::json;

pub struct MyProvider {
    client: Client,
    api_key: String,
    base_url: String,
}

impl MyProvider {
    pub fn new(api_key: String) -> Self {
        Self {
            client: Client::new(),
            api_key,
            base_url: "https://api.myprovider.ai/v1".to_string(),
        }
    }
}

#[async_trait]
impl Provider for MyProvider {
    fn capabilities(&self) -> ProviderCapabilities {
        ProviderCapabilities {
            native_tool_calling: true,   // set true if provider has native function calling
            vision: false,
            prompt_caching: false,
        }
    }

    async fn chat_with_system(
        &self,
        system_prompt: Option<&str>,
        message: &str,
        model: &str,
        temperature: f64,
    ) -> anyhow::Result<String> {
        let mut messages = vec![];

        if let Some(system) = system_prompt {
            messages.push(json!({"role": "system", "content": system}));
        }
        messages.push(json!({"role": "user", "content": message}));

        let response = self
            .client
            .post(format!("{}/chat/completions", self.base_url))
            .bearer_auth(&self.api_key)
            .json(&json!({
                "model": model,
                "messages": messages,
                "temperature": temperature,
            }))
            .send()
            .await?
            .error_for_status()?
            .json::<serde_json::Value>()
            .await?;

        let text = response["choices"][0]["message"]["content"]
            .as_str()
            .ok_or_else(|| anyhow::anyhow!("unexpected response format"))?
            .to_string();

        Ok(text)
    }
}
```

### Step 2: Register in the factory

In `src/providers/mod.rs`, add your provider to the factory function:

```rust
// In create_provider() or equivalent factory:
"myprovider" => {
    let api_key = config.provider_api_key("myprovider")
        .ok_or_else(|| anyhow::anyhow!("myprovider: MYPROVIDER_API_KEY not set"))?;
    Arc::new(MyProvider::new(api_key)) as Arc<dyn Provider>
}
```

### Step 3: Add config support

In `src/config/schema.rs`, add the provider to the recognized provider list and document the required environment variable (`MYPROVIDER_API_KEY`).

### Step 4: Add to providers reference

Document the new provider in `docs/reference/api/providers-reference.md` — provider ID, aliases, required env vars, and supported models.

### Step 5: Test

```rust
// src/providers/myprovider.rs (at bottom of file)
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn capabilities_report_correctly() {
        let provider = MyProvider::new("test-key".into());
        let caps = provider.capabilities();
        assert!(caps.native_tool_calling);
    }

    // Use mockito or similar for HTTP-level tests without real API calls
}
```

### Checklist

- [ ] `chat_with_system()` implemented and tested
- [ ] `capabilities()` returns correct flags
- [ ] Registered in provider factory
- [ ] Config schema updated (env var name documented)
- [ ] Entry added to `providers-reference.md`
- [ ] No real credentials in tests

---

## Adding a New Channel

A channel bridges a messaging platform to the agent. The required methods are `name()`, `send()`, and `listen()`.

### Step 1: Create the channel module

Create `src/channels/myplatform.rs`:

```rust
use crate::channels::traits::{Channel, ChannelMessage, SendMessage};
use async_trait::async_trait;
use tokio::sync::mpsc;

pub struct MyPlatformChannel {
    bot_token: String,
    allowed_users: Vec<String>,
}

impl MyPlatformChannel {
    pub fn new(bot_token: String, allowed_users: Vec<String>) -> Self {
        Self { bot_token, allowed_users }
    }

    fn is_allowed(&self, sender: &str) -> bool {
        self.allowed_users.is_empty()
            || self.allowed_users.contains(&"*".to_string())
            || self.allowed_users.contains(&sender.to_string())
    }
}

#[async_trait]
impl Channel for MyPlatformChannel {
    fn name(&self) -> &str {
        "myplatform"
    }

    async fn send(&self, message: &SendMessage) -> anyhow::Result<()> {
        // Call your platform's send API
        // Example: POST to https://api.myplatform.com/messages
        todo!("implement send")
    }

    async fn listen(&self, tx: mpsc::Sender<ChannelMessage>) -> anyhow::Result<()> {
        // Long-running loop: poll or maintain a WebSocket/webhook listener
        // For each incoming message, filter by allowed_users, then send to tx:

        loop {
            // receive message from platform...
            let raw_msg = todo!("receive from platform");

            if !self.is_allowed(&raw_msg.sender) {
                continue;
            }

            tx.send(ChannelMessage {
                id: raw_msg.id,
                sender: raw_msg.sender.clone(),
                reply_target: raw_msg.sender,
                content: raw_msg.text,
                channel: self.name().to_string(),
                timestamp: raw_msg.timestamp,
                thread_ts: None,
                interruption_scope_id: None,
            })
            .await
            .map_err(|e| anyhow::anyhow!("channel send error: {e}"))?;
        }
    }

    async fn health_check(&self) -> bool {
        // Try a lightweight API call to verify the bot token works
        true
    }

    async fn start_typing(&self, recipient: &str) -> anyhow::Result<()> {
        // Optional: send a "typing..." indicator to the platform
        Ok(())
    }
}
```

### Step 2: Register in the factory

In `src/channels/mod.rs`:

```rust
// In create_channels() or equivalent:
if let Some(myplatform_config) = &config.channels_config.myplatform {
    channels.push(Arc::new(MyPlatformChannel::new(
        myplatform_config.bot_token.clone(),
        myplatform_config.allowed_users.clone(),
    )));
}
```

### Step 3: Add config schema

In `src/config/schema.rs`, add a `MyPlatformChannelConfig` struct and include it in `ChannelsConfig`:

```rust
#[derive(Debug, Clone, Serialize, Deserialize, JsonSchema)]
pub struct MyPlatformChannelConfig {
    pub bot_token: String,
    #[serde(default)]
    pub allowed_users: Vec<String>,
}
```

### Step 4: Document

Add to `docs/reference/api/channels-reference.md`:
- Config fields and example
- Allowlist semantics
- Supported delivery modes (typing indicators, threading, reactions, etc.)
- Webhook setup instructions if applicable

### Session Management

If your platform supports threaded conversations, use `thread_ts` in `ChannelMessage`. The session store (`src/channels/session_store.rs`) maps `(channel, sender, thread_ts)` to conversation histories.

### Draft Updates

For platforms that support editing in-place (e.g., Slack), implement `supports_draft_updates()`, `send_draft()`, `update_draft()`, and `finalize_draft()` to stream the agent's response as it's generated.

### Checklist

- [ ] `name()`, `send()`, `listen()` implemented
- [ ] `health_check()` implemented
- [ ] Registered in channel factory
- [ ] Config schema added
- [ ] Entry added to `channels-reference.md`
- [ ] Tested with `channel doctor`

---

## Adding a New Tool

A tool is the agent's capability. It must have a stable name (used in function calling), a description (shown to the LLM), a JSON Schema for parameters, and an `execute()` implementation.

### Step 1: Create the tool module

Create `src/tools/mytool.rs`:

```rust
use crate::security::SecurityPolicy;
use crate::tools::traits::{Tool, ToolResult};
use async_trait::async_trait;
use serde_json::{json, Value};
use std::sync::Arc;

pub struct MyTool {
    policy: Arc<SecurityPolicy>,
}

impl MyTool {
    pub fn new(policy: Arc<SecurityPolicy>) -> Self {
        Self { policy }
    }
}

#[async_trait]
impl Tool for MyTool {
    fn name(&self) -> &str {
        "my_tool"  // Must be unique across all tools; snake_case
    }

    fn description(&self) -> &str {
        "Does something useful. Provide a concise, accurate description \
         that helps the LLM decide when to call this tool."
    }

    fn parameters_schema(&self) -> Value {
        json!({
            "type": "object",
            "properties": {
                "input": {
                    "type": "string",
                    "description": "The input to process"
                },
                "mode": {
                    "type": "string",
                    "enum": ["fast", "thorough"],
                    "description": "Processing mode"
                }
            },
            "required": ["input"]
        })
    }

    async fn execute(&self, args: Value) -> anyhow::Result<ToolResult> {
        let input = args["input"]
            .as_str()
            .ok_or_else(|| anyhow::anyhow!("missing required parameter: input"))?;

        // Classify as Read or Act for security policy check
        // (Act operations should be blocked in ReadOnly mode)
        // self.policy.check_operation(ToolOperation::Act)?;

        // ... your implementation ...
        let result = format!("processed: {input}");

        Ok(ToolResult {
            success: true,
            output: result,
            error: None,
        })
    }
}
```

### Step 2: Register in the tool registry

In `src/tools/mod.rs`, add to `default_tools()` or `all_tools()`:

```rust
tools.push(Arc::new(MyTool::new(Arc::clone(&policy))));
```

### Step 3: Security classification

Decide the tool's risk tier:
- **Read** — only observes state, no side effects. Can be allowed in `ReadOnly` autonomy.
- **Act** — modifies state. Call `policy.check_operation(ToolOperation::Act)?` at the start of `execute()`.
- **High** — elevated risk. Add to the high-risk list in `src/security/policy.rs`.

### Step 4: Add parameter validation

Always validate required parameters and return clear error messages:

```rust
async fn execute(&self, args: Value) -> anyhow::Result<ToolResult> {
    let input = match args["input"].as_str() {
        Some(s) if !s.is_empty() => s,
        Some(_) => return Ok(ToolResult {
            success: false,
            output: String::new(),
            error: Some("input must not be empty".into()),
        }),
        None => return Ok(ToolResult {
            success: false,
            output: String::new(),
            error: Some("missing required parameter: input".into()),
        }),
    };
    // ...
}
```

### Step 5: Test

```rust
#[cfg(test)]
mod tests {
    use super::*;

    fn make_tool() -> MyTool {
        MyTool::new(Arc::new(SecurityPolicy::permissive()))
    }

    #[tokio::test]
    async fn execute_succeeds_with_valid_input() {
        let tool = make_tool();
        let result = tool.execute(json!({"input": "hello"})).await.unwrap();
        assert!(result.success);
        assert!(result.output.contains("hello"));
    }

    #[tokio::test]
    async fn execute_fails_with_missing_input() {
        let tool = make_tool();
        let result = tool.execute(json!({})).await.unwrap();
        assert!(!result.success);
        assert!(result.error.is_some());
    }

    #[test]
    fn spec_has_correct_name_and_schema() {
        let tool = make_tool();
        let spec = tool.spec();
        assert_eq!(spec.name, "my_tool");
        assert_eq!(spec.parameters["type"], "object");
    }
}
```

### Checklist

- [ ] `name()` is snake_case, unique, stable (changing it breaks existing conversations)
- [ ] `description()` accurately describes when to call this tool
- [ ] `parameters_schema()` covers all parameters with types and descriptions
- [ ] `execute()` validates required parameters
- [ ] Security tier classified; policy check called for Act/High tools
- [ ] File paths validated against workspace boundary if reading/writing files
- [ ] Registered in tool registry
- [ ] Unit tests cover success and error cases
- [ ] Entry added to `docs/reference/tools-reference.md`

---

## Adding a Memory Backend

Implement the `Memory` trait in a new module under `src/memory/`.

### Step 1: Create the backend module

```rust
// src/memory/mybackend.rs
use crate::memory::traits::{Memory, MemoryCategory, MemoryEntry, ProceduralMessage};
use async_trait::async_trait;

pub struct MyBackend {
    // connection pool, file handles, etc.
}

impl MyBackend {
    pub async fn new(connection_string: &str) -> anyhow::Result<Self> {
        // initialize backend
        Ok(Self { /* ... */ })
    }
}

#[async_trait]
impl Memory for MyBackend {
    fn name(&self) -> &str {
        "mybackend"
    }

    async fn store(
        &self, key: &str, content: &str,
        category: MemoryCategory, session_id: Option<&str>,
    ) -> anyhow::Result<()> {
        // persist the entry
        todo!()
    }

    async fn recall(
        &self, query: &str, limit: usize,
        session_id: Option<&str>,
    ) -> anyhow::Result<Vec<MemoryEntry>> {
        // search by query
        todo!()
    }

    async fn get(&self, key: &str) -> anyhow::Result<Option<MemoryEntry>> {
        todo!()
    }

    async fn list(
        &self, category: Option<&MemoryCategory>,
        session_id: Option<&str>,
    ) -> anyhow::Result<Vec<MemoryEntry>> {
        todo!()
    }

    async fn forget(&self, key: &str) -> anyhow::Result<bool> {
        todo!()
    }

    async fn count(&self) -> anyhow::Result<usize> {
        todo!()
    }

    async fn health_check(&self) -> bool {
        // lightweight connectivity check
        true
    }
}
```

### Step 2: Register in the factory

In `src/memory/mod.rs`:

```rust
"mybackend" => {
    let backend = MyBackend::new(&config.memory.connection_string).await?;
    Arc::new(backend) as Arc<dyn Memory>
}
```

### Step 3: Add config schema

Add config fields to `src/config/schema.rs` under `MemoryConfig`.

### Checklist

- [ ] All required `Memory` trait methods implemented
- [ ] `health_check()` returns meaningful connectivity status
- [ ] Feature flag added if the backend requires optional dependencies (e.g., `memory-mybackend`)
- [ ] Registered in memory factory
- [ ] Config schema updated
- [ ] Tests written (store → recall → forget roundtrip at minimum)
- [ ] Entry added to `docs/reference/memory-reference.md`

---

## Adding a Sandbox Backend

Sandboxes isolate shell command execution at the OS level.

### Step 1: Implement the trait

Check `src/security/sandbox/` for the `Sandbox` trait definition (e.g., see `docker.rs` or `firejail.rs` as reference).

### Step 2: Register in detection

In `src/security/sandbox/detect.rs`, add your sandbox to `create_sandbox()`:

```rust
"mysandbox" => {
    if my_sandbox_available() {
        Some(Arc::new(MySandbox::new()) as Arc<dyn Sandbox>)
    } else {
        tracing::warn!("mysandbox not available, falling back");
        None
    }
}
```

The detection function tries backends in order and uses the first available one.

### Checklist

- [ ] Feature flag added if it requires optional dependencies (`sandbox-mysandbox`)
- [ ] Registered in `detect.rs`
- [ ] Graceful fallback if sandbox binary is not installed
- [ ] Security implications documented in PR

---

## Adding a Hardware Board

Hardware boards are registered as peripherals and queried by the hardware tools.

### Step 1: Implement the `Peripheral` trait

See `src/peripherals/traits.rs`. Reference implementations: `src/peripherals/nucleo.rs`, `src/peripherals/arduino.rs`.

### Step 2: Register in the peripheral factory

In `src/peripherals/mod.rs`, add the board type to the factory.

### Step 3: Add datasheet

Create `docs/hardware/datasheets/<board-name>.md` with memory map, pinout, and UART configuration. See existing datasheets for format.

### Step 4: Document setup

Add `docs/hardware/<board-name>-setup.md` with step-by-step connection and configuration instructions.

---

## Testing Patterns

### Unit Tests
Test the implementation in isolation:
- Use mock HTTP servers (e.g., `mockito`) for providers
- Use in-memory SQLite for storage-backed backends
- Provide a `permissive()` security policy for tool tests

### Integration Tests
Test against a real service when possible:
- Place in `tests/integration/`
- Guard with `#[cfg(feature = "live-tests")]` or a `ZEROCLAW_LIVE_TESTS` env var

### Channel Tests
For channel integrations, see `docs/contributing/testing-telegram.md` for the pattern used with Telegram — mock bots that exercise the full channel → agent → reply path.

---

## CI Risk Tier

Changes to these areas are **Track C (High risk)** and require thorough review:

| Area | Why |
|---|---|
| `src/security/**` | Access control, sandboxing |
| `src/tools/**` | Agent capability surface |
| `src/gateway/**` | Inbound network boundary |
| `src/runtime/**` | Core execution model |
| `.github/workflows/**` | CI/CD pipeline integrity |

Track C PRs require:
1. Risk section in PR description
2. Rollback plan documented
3. At least one reviewer with security background

For details, see [pr-workflow.md](pr-workflow.md) and the change playbooks at `docs/contributing/change-playbooks.md`.

---

## Related Docs

- [custom-providers.md](custom-providers.md) — Connecting OpenAI/Anthropic-compatible endpoints without code
- [adding-boards-and-tools.md](adding-boards-and-tools.md) — Hardware peripheral playbook
- [extension-examples.md](extension-examples.md) — Reference implementations
- [testing.md](testing.md) — Full testing strategy
- [pr-workflow.md](pr-workflow.md) — PR lifecycle and risk routing
- [architecture/overview.md](../architecture/overview.md) — System architecture context
- [tools-reference.md](../reference/tools-reference.md) — Existing tools to reference or reuse
- [memory-reference.md](../reference/memory-reference.md) — Memory backend architecture
