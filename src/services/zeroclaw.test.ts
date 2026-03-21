import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock child_process before importing the module
vi.mock("node:child_process", () => ({
  execFile: vi.fn(),
}));

vi.mock("node:fs", () => ({
  chmodSync: vi.fn(),
}));

vi.mock("zeroclaw", () => ({
  getBinaryPath: () => "/mock/zeroclaw-binary",
  parseOutput: (stdout: string, stderr: string, exitCode: number) => {
    const text = stdout.trim();
    if (!text || exitCode !== 0) {
      return { success: false, message: "", error: stderr || "empty response" };
    }
    return { success: true, message: text, error: undefined };
  },
}));

const { execFile } = await import("node:child_process");
const { queryZeroClaw } = await import("./zeroclaw.js");

describe("queryZeroClaw", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.OPENAI_API_KEY = "sk-test";
    process.env.GEMINI_API_KEY = "AIza-test";
  });

  it("calls zeroclaw with openai provider and correct args", async () => {
    const mockExecFile = vi.mocked(execFile) as any;
    mockExecFile.mockImplementation((_cmd: any, _args: any, _opts: any, callback: any) => {
      callback(null, { stdout: "Paris", stderr: "" });
    });

    const result = await queryZeroClaw("openai", "Capital of France?");
    expect(result).toBe("Paris");

    expect(mockExecFile).toHaveBeenCalledWith(
      "/mock/zeroclaw-binary",
      expect.arrayContaining(["-p", "openai", "-m", "Capital of France?"]),
      expect.any(Object),
      expect.any(Function)
    );
  });

  it("calls zeroclaw with gemini provider", async () => {
    const mockExecFile = vi.mocked(execFile) as any;
    mockExecFile.mockImplementation((_cmd: any, _args: any, _opts: any, callback: any) => {
      callback(null, { stdout: "42", stderr: "" });
    });

    const result = await queryZeroClaw("gemini", "What is 6x7?");
    expect(result).toBe("42");

    expect(mockExecFile).toHaveBeenCalledWith(
      "/mock/zeroclaw-binary",
      expect.arrayContaining(["-p", "gemini"]),
      expect.any(Object),
      expect.any(Function)
    );
  });

  it("throws when zeroclaw exits with error", async () => {
    const mockExecFile = vi.mocked(execFile) as any;
    mockExecFile.mockImplementation((_cmd: any, _args: any, _opts: any, callback: any) => {
      const err = Object.assign(new Error("Command failed"), { code: 1, stdout: "", stderr: "API key invalid" });
      callback(err, { stdout: "", stderr: "API key invalid" });
    });

    await expect(queryZeroClaw("openai", "hello")).rejects.toThrow();
  });

  it("passes OPENAI_API_KEY and GEMINI_API_KEY in env", async () => {
    const mockExecFile = vi.mocked(execFile) as any;
    mockExecFile.mockImplementation((_cmd: any, _args: any, opts: any, callback: any) => {
      expect(opts.env.OPENAI_API_KEY).toBe("sk-test");
      expect(opts.env.GEMINI_API_KEY).toBe("AIza-test");
      callback(null, { stdout: "ok", stderr: "" });
    });

    await queryZeroClaw("openai", "test");
  });
});
