import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { parseMessage } from "./parseMessage.js";

describe("parseMessage", () => {
  const originalEnv = process.env.DEFAULT_PROVIDER;

  beforeEach(() => {
    process.env.DEFAULT_PROVIDER = "openai";
  });

  afterEach(() => {
    process.env.DEFAULT_PROVIDER = originalEnv;
  });

  it("routes /gpt prefix to openai", () => {
    const result = parseMessage("/gpt What is the weather?");
    expect(result).toEqual({ provider: "openai", text: "What is the weather?" });
  });

  it("routes /gemini prefix to gemini", () => {
    const result = parseMessage("/gemini Explain quantum computing");
    expect(result).toEqual({ provider: "gemini", text: "Explain quantum computing" });
  });

  it("routes bare message to default provider (openai)", () => {
    const result = parseMessage("Hello there");
    expect(result).toEqual({ provider: "openai", text: "Hello there" });
  });

  it("routes bare message to gemini when DEFAULT_PROVIDER=gemini", () => {
    process.env.DEFAULT_PROVIDER = "gemini";
    const result = parseMessage("Hello there");
    expect(result).toEqual({ provider: "gemini", text: "Hello there" });
  });

  it("returns null for empty string", () => {
    expect(parseMessage("")).toBeNull();
  });

  it("returns null for /gpt with only whitespace after prefix", () => {
    expect(parseMessage("/gpt ")).toBeNull();
  });

  it("treats bare /gpt (no space) as a plain message", () => {
    // startsWith("/gpt ") requires a space — /gpt alone is a regular message
    expect(parseMessage("/gpt")).toEqual({ provider: "openai", text: "/gpt" });
  });

  it("returns null for /gemini with only whitespace after prefix", () => {
    expect(parseMessage("/gemini ")).toBeNull();
  });

  it("treats bare /gemini (no space) as a plain message", () => {
    expect(parseMessage("/gemini")).toEqual({ provider: "openai", text: "/gemini" });
  });

  it("trims whitespace from text", () => {
    const result = parseMessage("/gpt   lots of spaces   ");
    expect(result?.text).toBe("lots of spaces");
  });

  it("treats /gpt without trailing space as bare message", () => {
    // "/gpt" alone is not a valid prefix match (no space after)
    const result = parseMessage("/gptSomething");
    expect(result).toEqual({ provider: "openai", text: "/gptSomething" });
  });
});
