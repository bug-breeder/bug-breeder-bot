import type { ZeroClawProvider } from "../types.js";

interface ParsedMessage {
  provider: ZeroClawProvider;
  text: string;
}

export function parseMessage(raw: string): ParsedMessage | null {
  let provider: ZeroClawProvider =
    (process.env.DEFAULT_PROVIDER as ZeroClawProvider) ?? "openai";
  let text = raw;

  if (raw.startsWith("/gpt ")) {
    provider = "openai";
    text = raw.slice(5);
  } else if (raw.startsWith("/gemini ")) {
    provider = "gemini";
    text = raw.slice(8);
  }

  text = text.trim();
  if (!text) return null;

  return { provider, text };
}
