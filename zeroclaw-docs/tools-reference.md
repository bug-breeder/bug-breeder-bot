# Tools Reference

**Audience:** Users and contributors.
**Scope:** Every tool built into ZeroClaw — descriptions, parameters, and security tier.
**Last refreshed:** March 21, 2026.

---

## Tool Execution Model

Tools are the agent's capability surface. When the LLM decides to call a tool, the flow is:

```
LLM response → tool_calls[] → Dispatcher → SecurityPolicy.check()
                                                      │
                                              ┌───────┴────────┐
                                              │  APPROVED       │
                                              │  Tool::execute()│
                                              │  ToolResult     │
                                              └───────┬────────┘
                                                      │
                                          Append to conversation history
                                          Re-send to LLM with result
```

Each tool is invoked with a `serde_json::Value` arguments object and returns:

```rust
pub struct ToolResult {
    pub success: bool,
    pub output: String,        // Shown to LLM
    pub error: Option<String>, // Error message if success=false
}
```

Tools are registered in `src/tools/mod.rs` and exposed to the LLM via JSON function-calling specs (native API format for providers that support it, or injected as system prompt text for others).

---

## Security Model

Every tool execution passes through `SecurityPolicy` before running:

| Check | Details |
|---|---|
| **Autonomy level** | `ReadOnly` — no side-effecting tools. `Supervised` — risky operations require approval. `Full` — autonomous within other limits. |
| **Workspace boundary** | All file paths must resolve to within `~/.zeroclaw/workspace/`. Symlinks are resolved before checking. |
| **Command allowlist** | Shell commands are matched against a configurable allowlist pattern set. |
| **Rate limiting** | A sliding 1-hour window caps total agentic actions (`max_actions_per_hour` in config). |
| **Tool iterations** | Max 10 tool-use iterations per user message (prevents infinite loops). |

Security tiers used in the table below:
- **Read** — observes state, no side effects; allowed in `ReadOnly` mode
- **Act** — modifies state; blocked in `ReadOnly` mode, may require approval in `Supervised` mode
- **High** — elevated risk; always requires explicit approval in `Supervised` mode

---

## Core I/O Tools

### `shell` — Execute shell commands
**File:** `src/tools/shell.rs` | **Tier:** Act

Runs a shell command in a subprocess, optionally inside a sandbox (Docker, Firejail, Bubblewrap, or Landlock if configured). Output is captured and returned.

| Parameter | Type | Description |
|---|---|---|
| `command` | string | The shell command to execute |
| `working_dir` | string? | Working directory (default: workspace) |
| `timeout_ms` | integer? | Max execution time in milliseconds |

**Security:** Command is matched against the allowlist before execution. The working directory is validated against the workspace boundary. Shell sandbox backend is selected at startup.

---

### `file_read` — Read file contents
**File:** `src/tools/file_read.rs` | **Tier:** Read

Reads the full content of a file within the workspace.

| Parameter | Type | Description |
|---|---|---|
| `path` | string | File path (relative to workspace or absolute within it) |
| `offset` | integer? | Line number to start reading from |
| `limit` | integer? | Maximum number of lines to read |

---

### `file_write` — Write file contents
**File:** `src/tools/file_write.rs` | **Tier:** Act

Creates or overwrites a file within the workspace.

| Parameter | Type | Description |
|---|---|---|
| `path` | string | File path within the workspace |
| `content` | string | Content to write |

---

### `file_edit` — Edit file with exact string replacement
**File:** `src/tools/file_edit.rs` | **Tier:** Act

Performs an exact string substitution in a file. Fails if `old_string` is not found or matches multiple locations (ambiguous).

| Parameter | Type | Description |
|---|---|---|
| `path` | string | File path within the workspace |
| `old_string` | string | The exact text to replace |
| `new_string` | string | The replacement text |
| `replace_all` | boolean? | Replace all occurrences (default: false) |

---

### `glob_search` — Find files by pattern
**File:** `src/tools/glob_search.rs` | **Tier:** Read

Finds files matching a glob pattern within the workspace.

| Parameter | Type | Description |
|---|---|---|
| `pattern` | string | Glob pattern, e.g. `**/*.rs` or `src/*.md` |
| `base_dir` | string? | Directory to search in (default: workspace) |

---

### `content_search` — Search file contents
**File:** `src/tools/content_search.rs` | **Tier:** Read

Searches file contents using regex (ripgrep-style). Faster than `shell` + `grep` and workspace-safe.

| Parameter | Type | Description |
|---|---|---|
| `pattern` | string | Regular expression pattern |
| `path` | string? | File or directory to search (default: workspace) |
| `glob` | string? | Glob filter, e.g. `*.rs` |
| `context` | integer? | Lines of context around each match |

---

### `workspace_tool` — Workspace metadata
**File:** `src/tools/workspace_tool.rs` | **Tier:** Read

Returns the current workspace path, available disk space, and basic directory structure.

---

### `backup_tool` — Create workspace backup
**File:** `src/tools/backup_tool.rs` | **Tier:** Act

Creates a timestamped ZIP archive of the workspace.

| Parameter | Type | Description |
|---|---|---|
| `destination` | string? | Output path for the backup ZIP |

---

## Web & Browser Tools

### `web_search_tool` — Search the web
**File:** `src/tools/web_search_tool.rs` | **Tier:** Read

Performs a web search and returns ranked results with titles, URLs, and snippets. Provider is selected based on `web_search_provider_routing.rs` configuration.

| Parameter | Type | Description |
|---|---|---|
| `query` | string | Search query |
| `num_results` | integer? | Max results to return (default: 5) |

---

### `web_fetch` — Fetch URL content
**File:** `src/tools/web_fetch.rs` | **Tier:** Read

Downloads a URL and returns the content. HTML is cleaned to readable text. Respects rate limits.

| Parameter | Type | Description |
|---|---|---|
| `url` | string | URL to fetch |
| `format` | string? | `text` (default) or `html` |

---

### `text_browser` — Text-mode browser
**File:** `src/tools/text_browser.rs` | **Tier:** Read

Fetches a URL and renders it as clean markdown text, stripping navigation and ads.

| Parameter | Type | Description |
|---|---|---|
| `url` | string | URL to browse |

---

### `browser` — Full browser automation
**File:** `src/tools/browser.rs` | **Tier:** Act (optional: `browser-native` feature)

Controls a headless browser (via WebDriver / fantoccini). Enables JavaScript-rendered pages, form filling, clicking, and screenshots.

| Parameter | Type | Description |
|---|---|---|
| `action` | string | `navigate`, `click`, `type`, `screenshot`, `get_text`, `scroll` |
| `url` | string? | URL to navigate to (for `navigate`) |
| `selector` | string? | CSS selector (for `click`, `type`, `get_text`) |
| `text` | string? | Text to type (for `type`) |

---

### `browser_open` — Open URL in default browser
**File:** `src/tools/browser_open.rs` | **Tier:** Act

Opens a URL in the host's default browser (user-facing, not headless).

| Parameter | Type | Description |
|---|---|---|
| `url` | string | URL to open |

---

### `browser_delegate` — Delegate browsing to sub-agent
**File:** `src/tools/browser_delegate.rs` | **Tier:** Act

Delegates a web task to a specialized browser sub-agent.

| Parameter | Type | Description |
|---|---|---|
| `task` | string | Natural language task description |
| `url` | string? | Starting URL |

---

### `screenshot` — Take a screenshot
**File:** `src/tools/screenshot.rs` | **Tier:** Read (optional: display access)

Captures a screenshot of the current display and returns it as a base64-encoded image.

---

### `http_request` — Generic HTTP request
**File:** `src/tools/http_request.rs` | **Tier:** Act

Makes an arbitrary HTTP request. Intended for API integrations not covered by dedicated tools.

| Parameter | Type | Description |
|---|---|---|
| `method` | string | HTTP method: `GET`, `POST`, `PUT`, `DELETE`, etc. |
| `url` | string | Request URL |
| `headers` | object? | Additional headers |
| `body` | string? | Request body |

---

## Memory Tools

### `memory_store` — Store a memory
**File:** `src/tools/memory_store.rs` | **Tier:** Act

Saves a key-value entry to the memory backend with a category.

| Parameter | Type | Description |
|---|---|---|
| `key` | string | Unique identifier for this memory |
| `content` | string | Content to store |
| `category` | string? | `core`, `daily`, `conversation`, or custom (default: `core`) |

---

### `memory_recall` — Recall memories by query
**File:** `src/tools/memory_recall.rs` | **Tier:** Read

Searches memory using keyword or semantic matching, returning the most relevant entries.

| Parameter | Type | Description |
|---|---|---|
| `query` | string | Search query |
| `limit` | integer? | Max entries to return (default: 5) |
| `category` | string? | Filter by category |

---

### `memory_forget` — Delete a memory
**File:** `src/tools/memory_forget.rs` | **Tier:** Act

Removes a memory entry by key.

| Parameter | Type | Description |
|---|---|---|
| `key` | string | Key of the memory to delete |

---

### `knowledge_tool` — Knowledge base management
**File:** `src/tools/knowledge_tool.rs` | **Tier:** Act

Higher-level knowledge management — stores structured facts with automatic chunking and optional embedding.

| Parameter | Type | Description |
|---|---|---|
| `action` | string | `store`, `search`, `delete` |
| `content` | string? | Content to store |
| `query` | string? | Search query |
| `key` | string? | Key for store/delete |

---

## Scheduling Tools

### `cron_add` — Add a cron job
**File:** `src/tools/cron_add.rs` | **Tier:** Act

Schedules a recurring message using a cron expression.

| Parameter | Type | Description |
|---|---|---|
| `expression` | string | Cron expression, e.g. `0 9 * * 1-5` |
| `message` | string | Message to send when triggered |
| `channel` | string? | Target channel name |
| `recipient` | string? | Target recipient ID |

---

### `cron_list` — List scheduled jobs
**File:** `src/tools/cron_list.rs` | **Tier:** Read

Returns all active cron jobs with their IDs, expressions, and next run times.

---

### `cron_remove` — Remove a cron job
**File:** `src/tools/cron_remove.rs` | **Tier:** Act

Deletes a scheduled job by ID.

| Parameter | Type | Description |
|---|---|---|
| `id` | string | Cron job ID to remove |

---

### `cron_update` — Update a cron job
**File:** `src/tools/cron_update.rs` | **Tier:** Act

Updates the expression or message of an existing cron job.

| Parameter | Type | Description |
|---|---|---|
| `id` | string | Cron job ID to update |
| `expression` | string? | New cron expression |
| `message` | string? | New message |

---

### `cron_run` — Trigger a cron job immediately
**File:** `src/tools/cron_run.rs` | **Tier:** Act

Manually executes a cron job outside of its schedule.

| Parameter | Type | Description |
|---|---|---|
| `id` | string | Cron job ID to run now |

---

### `cron_runs` — View cron execution history
**File:** `src/tools/cron_runs.rs` | **Tier:** Read

Returns the execution history for scheduled jobs, including last run time and outcome.

---

### `schedule` — One-shot delayed task
**File:** `src/tools/schedule.rs` | **Tier:** Act

Schedules a one-time message to be sent after a delay.

| Parameter | Type | Description |
|---|---|---|
| `delay` | string | Delay duration, e.g. `30m`, `2h`, `1d` |
| `message` | string | Message to send |
| `recipient` | string? | Target recipient |

---

## Integration Tools

### `google_workspace` — Google Workspace operations
**File:** `src/tools/google_workspace.rs` | **Tier:** Act

Integrates with Gmail, Google Calendar, Google Drive, and Google Docs via OAuth.

| Parameter | Type | Description |
|---|---|---|
| `service` | string | `gmail`, `calendar`, `drive`, `docs` |
| `action` | string | Service-specific action |
| `params` | object? | Action parameters |

---

### `microsoft365` — Microsoft 365 operations
**File:** `src/tools/microsoft365/` | **Tier:** Act

Integrates with Outlook, Teams, OneDrive, and SharePoint via Microsoft Graph API.

| Parameter | Type | Description |
|---|---|---|
| `service` | string | `outlook`, `teams`, `onedrive`, `sharepoint` |
| `action` | string | Service-specific action |
| `params` | object? | Action parameters |

---

### `jira_tool` — Jira issue management
**File:** `src/tools/jira_tool.rs` | **Tier:** Act

Creates, searches, and updates Jira issues.

| Parameter | Type | Description |
|---|---|---|
| `action` | string | `create`, `search`, `get`, `update`, `comment` |
| `project` | string? | Jira project key |
| `issue_key` | string? | Issue key (e.g. `PROJ-123`) |
| `params` | object? | Action-specific fields |

---

### `notion_tool` — Notion pages and databases
**File:** `src/tools/notion_tool.rs` | **Tier:** Act

Reads and writes Notion pages and database entries.

| Parameter | Type | Description |
|---|---|---|
| `action` | string | `search`, `get_page`, `create_page`, `update_page`, `query_database` |
| `params` | object? | Action-specific parameters |

---

### `linkedin` — LinkedIn operations
**File:** `src/tools/linkedin.rs` | **Tier:** Act

Posts and retrieves LinkedIn content, manages connections.

| Parameter | Type | Description |
|---|---|---|
| `action` | string | `post`, `get_feed`, `search_people`, `send_message` |
| `params` | object? | Action parameters |

---

### `project_intel` — Project intelligence
**File:** `src/tools/project_intel.rs` | **Tier:** Read

Analyzes a software project's structure, dependencies, and key patterns.

| Parameter | Type | Description |
|---|---|---|
| `path` | string? | Project directory (default: workspace) |
| `focus` | string? | Area to analyze: `structure`, `dependencies`, `patterns` |

---

### `composio` — Composio action runner
**File:** `src/tools/composio.rs` | **Tier:** Act

Executes actions from the Composio platform (250+ integrations).

| Parameter | Type | Description |
|---|---|---|
| `action` | string | Composio action name |
| `params` | object? | Action parameters |

---

### `pushover` — Push notifications
**File:** `src/tools/pushover.rs` | **Tier:** Act

Sends push notifications via the Pushover service.

| Parameter | Type | Description |
|---|---|---|
| `message` | string | Notification message |
| `title` | string? | Notification title |
| `priority` | integer? | Priority (-2 to 2, default: 0) |

---

## Delegation & Multi-Agent Tools

### `delegate` — Delegate to sub-agent
**File:** `src/tools/delegate.rs` | **Tier:** Act

Spawns a sub-agent to handle a task, returning its result.

| Parameter | Type | Description |
|---|---|---|
| `task` | string | Task description for the sub-agent |
| `provider` | string? | Override provider for sub-agent |
| `model` | string? | Override model for sub-agent |
| `tools` | array? | Tool names the sub-agent may use |

---

### `swarm` — Parallel multi-agent execution
**File:** `src/tools/swarm.rs` | **Tier:** Act

Runs multiple sub-agents in parallel on independent sub-tasks and aggregates results.

| Parameter | Type | Description |
|---|---|---|
| `tasks` | array | List of task objects, each with `task` and optional `tools` |
| `aggregate` | boolean? | Whether to synthesize results into a summary |

---

### `node_tool` — Multi-node agent coordination
**File:** `src/tools/node_tool.rs` | **Tier:** Act

Sends a task to a remote ZeroClaw node via the Nodes API.

| Parameter | Type | Description |
|---|---|---|
| `node_id` | string | Target node identifier |
| `task` | string | Task to send |

---

## Hardware Tools

### `hardware_board_info` — Query board information
**File:** `src/tools/hardware_board_info.rs` | **Tier:** Read (optional: `hardware` feature)

Returns information about registered hardware boards (name, type, connection status).

---

### `hardware_memory_read` — Read board memory
**File:** `src/tools/hardware_memory_read.rs` | **Tier:** Read (optional: `probe` feature)

Reads memory from a connected MCU (STM32) via probe-rs debug adapter.

| Parameter | Type | Description |
|---|---|---|
| `peripheral_id` | string | Board/peripheral identifier |
| `address` | string | Memory address (hex, e.g. `0x20000000`) |
| `length` | integer | Number of bytes to read |

---

### `hardware_memory_map` — Get memory map
**File:** `src/tools/hardware_memory_map.rs` | **Tier:** Read (optional: `probe` feature)

Returns the memory map (flash, SRAM, peripherals) for a registered board.

| Parameter | Type | Description |
|---|---|---|
| `peripheral_id` | string | Board/peripheral identifier |

---

## MCP Tools

### `mcp_tool` — Call an MCP server tool
**File:** `src/tools/mcp_tool.rs` | **Tier:** Variable

Invokes a tool exposed by a connected Model Context Protocol (MCP) server. Each registered MCP server's tools are enumerated at startup and exposed to the LLM as `mcp_<server>_<tool>` entries.

| Parameter | Type | Description |
|---|---|---|
| `server` | string | MCP server name |
| `tool` | string | Tool name on the server |
| `arguments` | object | Tool arguments |

MCP tool filtering is controlled by `groups` in config — see `config-reference.md` for `always` / `dynamic` / `never` group semantics.

---

## SOP (Standard Operating Procedure) Tools

### `sop_list` — List SOPs
**File:** `src/tools/sop_list.rs` | **Tier:** Read

Lists all registered Standard Operating Procedures.

### `sop_status` — SOP execution status
**File:** `src/tools/sop_status.rs` | **Tier:** Read

Returns the current execution state of a running SOP instance.

| Parameter | Type | Description |
|---|---|---|
| `instance_id` | string | SOP instance ID |

### `sop_execute` — Execute an SOP
**File:** `src/tools/sop_execute.rs` | **Tier:** Act

Starts execution of a Standard Operating Procedure.

| Parameter | Type | Description |
|---|---|---|
| `sop_id` | string | SOP identifier |
| `params` | object? | Input parameters |

### `sop_advance` — Advance SOP to next step
**File:** `src/tools/sop_advance.rs` | **Tier:** Act

Advances a paused SOP to its next step (used in approval-gated workflows).

| Parameter | Type | Description |
|---|---|---|
| `instance_id` | string | SOP instance ID |

### `sop_approve` — Approve an SOP step
**File:** `src/tools/sop_approve.rs` | **Tier:** Act

Approves a pending SOP step, unblocking execution.

| Parameter | Type | Description |
|---|---|---|
| `instance_id` | string | SOP instance ID |
| `step_id` | string | Step ID to approve |

---

## Utility Tools

### `calculator` — Mathematical calculations
**File:** `src/tools/calculator.rs` | **Tier:** Read

Evaluates mathematical expressions.

| Parameter | Type | Description |
|---|---|---|
| `expression` | string | Math expression, e.g. `(2 + 3) * sqrt(16)` |

---

### `pdf_read` — Read PDF text
**File:** `src/tools/pdf_read.rs` | **Tier:** Read (optional: `rag-pdf` feature)

Extracts text content from a PDF file.

| Parameter | Type | Description |
|---|---|---|
| `path` | string | Path to PDF file within workspace |
| `pages` | string? | Page range, e.g. `1-5` or `3` |

---

### `image_info` — Analyze an image
**File:** `src/tools/image_info.rs` | **Tier:** Read

Returns metadata and optionally LLM-powered description of an image file.

| Parameter | Type | Description |
|---|---|---|
| `path` | string | Path to image file |
| `describe` | boolean? | Use vision model to describe content (default: false) |

---

### `git_operations` — Git repository operations
**File:** `src/tools/git_operations.rs` | **Tier:** Act

Runs git commands (status, diff, log, add, commit, push) within the workspace.

| Parameter | Type | Description |
|---|---|---|
| `command` | string | Git subcommand: `status`, `diff`, `log`, `add`, `commit`, `push`, `pull` |
| `args` | array? | Additional arguments |

---

### `model_switch` — Switch LLM model mid-conversation
**File:** `src/tools/model_switch.rs` | **Tier:** Act

Switches the active provider/model for the current conversation.

| Parameter | Type | Description |
|---|---|---|
| `provider` | string | Provider name |
| `model` | string | Model ID |

---

### `model_routing_config` — Configure model routing
**File:** `src/tools/model_routing_config.rs` | **Tier:** Act

Sets routing rules to direct different request types (search, code, writing) to specific models.

| Parameter | Type | Description |
|---|---|---|
| `rules` | array | Routing rules: each with `task_type`, `provider`, `model` |

---

### `security_ops` — Security policy operations
**File:** `src/tools/security_ops.rs` | **Tier:** High

Views and modifies security policy settings at runtime.

| Parameter | Type | Description |
|---|---|---|
| `action` | string | `get_policy`, `set_autonomy`, `list_forbidden` |
| `params` | object? | Action-specific parameters |

---

### `read_skill` — Load a skill definition
**File:** `src/tools/read_skill.rs` | **Tier:** Read

Reads a skill definition file from the skills directory.

| Parameter | Type | Description |
|---|---|---|
| `skill_id` | string | Skill identifier |

---

### `verifiable_intent` — Intent verification
**File:** `src/tools/verifiable_intent.rs` | **Tier:** High

Records and verifies user intent for high-risk operations. Used in approval workflows.

| Parameter | Type | Description |
|---|---|---|
| `action` | string | Description of the action requiring verification |
| `otp` | string? | One-time password if required |

---

### `cli_discovery` — Discover CLI tools
**File:** `src/tools/cli_discovery.rs` | **Tier:** Read

Discovers available command-line tools on the host system.

| Parameter | Type | Description |
|---|---|---|
| `tool_names` | array? | Specific tools to look for |

---

### `tool_search` — Search available tools
**File:** `src/tools/tool_search.rs` | **Tier:** Read

Searches the tool registry by name or description.

| Parameter | Type | Description |
|---|---|---|
| `query` | string | Search query |

---

### `data_management` — Data pipeline operations
**File:** `src/tools/data_management.rs` | **Tier:** Act

Manages structured data files (CSV, JSON, YAML) — read, filter, transform, write.

| Parameter | Type | Description |
|---|---|---|
| `action` | string | `read`, `filter`, `transform`, `write` |
| `path` | string | Data file path |
| `params` | object? | Action-specific parameters |

---

### `cloud_ops` — Cloud infrastructure operations
**File:** `src/tools/cloud_ops.rs` | **Tier:** High

Interacts with cloud provider APIs (AWS, GCP, Azure) for infrastructure queries.

| Parameter | Type | Description |
|---|---|---|
| `provider` | string | `aws`, `gcp`, `azure` |
| `service` | string | Service name |
| `action` | string | API action |
| `params` | object? | Action parameters |

---

### `cloud_patterns` — Cloud pattern library
**File:** `src/tools/cloud_patterns.rs` | **Tier:** Read

Returns architecture patterns and best practices for cloud deployments.

---

### `report_templates` — Generate structured reports
**File:** `src/tools/report_templates.rs` | **Tier:** Act

Generates structured reports from templates.

| Parameter | Type | Description |
|---|---|---|
| `template` | string | Template name |
| `data` | object | Data to fill the template |
| `output_path` | string? | Where to write the report |

---

### `proxy_config` — Proxy configuration
**File:** `src/tools/proxy_config.rs` | **Tier:** Act

Reads or updates HTTP proxy configuration.

---

## Tool Security Tier Summary

| Tier | Description | Autonomy Required |
|---|---|---|
| **Read** | Observes state only | Any level including `ReadOnly` |
| **Act** | Modifies state or makes external calls | `Supervised` or `Full` |
| **High** | Elevated risk — security, infrastructure, credentials | Explicit approval in `Supervised`; `Full` only |

---

## Related Docs

- [commands-reference.md](cli/commands-reference.md) — CLI equivalents for tool operations
- [config-reference.md](api/config-reference.md) — Tool configuration keys
- [architecture/overview.md](../architecture/overview.md) — How tools fit into the agent loop
- [contributing/extension-guide.md](../contributing/extension-guide.md) — Adding new tools
