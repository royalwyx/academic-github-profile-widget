import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { parseCliArgs, runCli } from "../src/cli/index.js";

let tempDirs: string[] = [];

afterEach(async () => {
  for (const tempDir of tempDirs) {
    await rm(tempDir, { recursive: true, force: true });
  }
  tempDirs = [];
  vi.restoreAllMocks();
});

describe("parseCliArgs", () => {
  it("parses generate options", () => {
    const args = parseCliArgs([
      "node",
      "academic-profile-widget",
      "generate",
      "--author",
      "A1234567890",
      "--out",
      "assets/research-card.svg",
      "--theme",
      "dark",
      "--accent",
      "#2da44e"
    ]);

    expect(args).toMatchObject({
      command: "generate",
      author: "A1234567890",
      out: "assets/research-card.svg",
      theme: "dark",
      accent: "#2da44e",
      demo: false
    });
  });

  it("requires an author unless demo mode is used", () => {
    expect(() => parseCliArgs(["node", "academic-profile-widget", "generate"])).toThrow(
      /--author is required/
    );
  });
});

describe("runCli", () => {
  it("writes a demo SVG and Markdown snippet without OpenAlex", async () => {
    const tempDir = await mkdtemp(path.join(os.tmpdir(), "academic-widget-"));
    tempDirs.push(tempDir);
    const svgPath = path.join(tempDir, "research-card.svg");
    const markdownPath = path.join(tempDir, "embed.md");
    vi.spyOn(process.stdout, "write").mockImplementation(() => true);

    await runCli([
      "node",
      "academic-profile-widget",
      "generate",
      "--demo",
      "--out",
      svgPath,
      "--markdown-out",
      markdownPath
    ]);

    expect(existsSync(svgPath)).toBe(true);
    expect(existsSync(markdownPath)).toBe(true);
    expect(readFileSync(svgPath, "utf8")).toContain("Dr. Ada Lovelace");
    expect(readFileSync(markdownPath, "utf8")).toContain("research-card.svg");
  });
});
