import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { chmodSync } from "node:fs";
import { getBinaryPath, parseOutput } from "zeroclaw";
import type { ZeroClawProvider } from "../types.js";

const execFileAsync = promisify(execFile);

const PROVIDER_CONFIG: Record<
  ZeroClawProvider,
  { provider: string; model: string }
> = {
  openai: {
    provider: "openai",
    model: process.env.OPENAI_MODEL ?? "gpt-5.4-mini",
  },
  gemini: {
    provider: "gemini",
    model: "gemini-2.0-flash",
  },
};

const binaryPath = getBinaryPath();
// Ensure binary is executable (npm install doesn't preserve +x on all systems)
try { chmodSync(binaryPath, 0o755); } catch { /* already executable */ }

export async function queryZeroClaw(
  provider: ZeroClawProvider,
  message: string
): Promise<string> {
  const cfg = PROVIDER_CONFIG[provider];

  const { stdout, stderr } = await execFileAsync(
    binaryPath,
    ["agent", "-p", cfg.provider, "--model", cfg.model, "-m", message],
    {
      env: {
        ...process.env,
        ZEROCLAW_CONFIG_DIR: process.env.ZEROCLAW_CONFIG_DIR ?? "/tmp/zeroclaw-bot",
        RUST_LOG: "warn",
      },
      timeout: 60_000,
    }
  );

  const result = parseOutput(stdout, stderr, 0);
  if (!result.success) {
    throw new Error(result.error ?? "ZeroClaw returned empty response");
  }
  return result.message;
}
