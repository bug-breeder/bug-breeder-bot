import { describe, it, expect, vi, beforeEach } from "vitest";
import { parseMessage } from "../utils/parseMessage.js";

vi.mock("./zeroclaw.js", () => ({
  queryZeroClaw: vi.fn(),
}));

const { queryZeroClaw } = await import("./zeroclaw.js");

// Simulate what the bot.on("message:text") handler does
async function handleTelegramMessage(
  text: string,
  mockReply: (msg: string) => Promise<void>
) {
  const parsed = parseMessage(text);
  if (!parsed) return;

  try {
    const reply = await queryZeroClaw(parsed.provider, parsed.text);
    await mockReply(reply);
  } catch {
    await mockReply("Sorry, an error occurred.");
  }
}

describe("Telegram message handler logic", () => {
  const mockReply = vi.fn().mockResolvedValue(undefined);

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.DEFAULT_PROVIDER = "openai";
  });

  it("replies to a plain message via openai", async () => {
    vi.mocked(queryZeroClaw).mockResolvedValue("Hello!");
    await handleTelegramMessage("Hi", mockReply);
    expect(queryZeroClaw).toHaveBeenCalledWith("openai", "Hi");
    expect(mockReply).toHaveBeenCalledWith("Hello!");
  });

  it("routes /gpt to openai", async () => {
    vi.mocked(queryZeroClaw).mockResolvedValue("Paris");
    await handleTelegramMessage("/gpt Capital of France?", mockReply);
    expect(queryZeroClaw).toHaveBeenCalledWith("openai", "Capital of France?");
  });

  it("routes /gemini to gemini", async () => {
    vi.mocked(queryZeroClaw).mockResolvedValue("42");
    await handleTelegramMessage("/gemini What is 6x7?", mockReply);
    expect(queryZeroClaw).toHaveBeenCalledWith("gemini", "What is 6x7?");
  });

  it("sends error message when AI throws", async () => {
    vi.mocked(queryZeroClaw).mockRejectedValue(new Error("API down"));
    await handleTelegramMessage("Hello", mockReply);
    expect(mockReply).toHaveBeenCalledWith("Sorry, an error occurred.");
  });

  it("ignores empty messages", async () => {
    await handleTelegramMessage("", mockReply);
    expect(queryZeroClaw).not.toHaveBeenCalled();
  });
});
