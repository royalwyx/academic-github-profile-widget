#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { demoProfile } from "../lib/fixture.js";
import { createMarkdownEmbed } from "../lib/markdown.js";
import { fetchOpenAlexProfile } from "../lib/openalex.js";
import { renderProfileSvg } from "../lib/svgRenderer.js";
import type { ThemeName, WidgetOptions } from "../lib/types.js";

interface GenerateArgs {
  command: "generate";
  author?: string;
  out: string;
  markdownOut?: string;
  theme: ThemeName;
  accent: string;
  demo: boolean;
}

export function usage(): string {
  return `Academic GitHub Profile Widget

Usage:
  academic-profile-widget generate --author A1234567890 --out examples/research-card.svg
  academic-profile-widget generate --demo --out examples/research-card.svg --markdown-out examples/embed.md

Options:
  --author <id>         OpenAlex Author ID, for example A1234567890
  --out <file>          Output SVG path
  --markdown-out <file> Optional Markdown embed snippet path
  --theme <light|dark>  Widget theme, default light
  --accent <hex>        Accent color, default #0366d6
  --demo                Use fictional fixture data and skip OpenAlex API calls
`;
}

export function parseCliArgs(argv: string[]): GenerateArgs {
  const [, , command, ...tokens] = argv;

  if (command !== "generate") {
    throw new Error(usage());
  }

  const args: GenerateArgs = {
    command,
    out: "examples/research-card.svg",
    theme: "light",
    accent: "#0366d6",
    demo: false
  };

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    const next = tokens[index + 1];

    if (token === "--demo") {
      args.demo = true;
      continue;
    }

    if (token === "--author" && next) {
      args.author = next;
      index += 1;
      continue;
    }

    if (token === "--out" && next) {
      args.out = next;
      index += 1;
      continue;
    }

    if (token === "--markdown-out" && next) {
      args.markdownOut = next;
      index += 1;
      continue;
    }

    if (token === "--theme" && next) {
      if (next !== "light" && next !== "dark") {
        throw new Error("--theme must be light or dark.");
      }
      args.theme = next;
      index += 1;
      continue;
    }

    if (token === "--accent" && next) {
      args.accent = next;
      index += 1;
      continue;
    }

    throw new Error(`Unknown or incomplete option: ${token}\n\n${usage()}`);
  }

  if (!args.demo && !args.author) {
    throw new Error("--author is required unless --demo is used.");
  }

  return args;
}

async function writeOutput(filePath: string, contents: string): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, contents, "utf8");
}

export async function runCli(argv = process.argv): Promise<void> {
  const args = parseCliArgs(argv);
  const profile = args.demo
    ? demoProfile
    : await fetchOpenAlexProfile(args.author as string, process.env.OPENALEX_API_KEY);
  const options: WidgetOptions = { theme: args.theme, accent: args.accent };
  const svg = renderProfileSvg(profile, options);

  await writeOutput(args.out, svg);

  if (args.markdownOut) {
    const markdown = createMarkdownEmbed(profile, {
      imagePath: args.out,
      theme: args.theme,
      accent: args.accent
    });
    await writeOutput(args.markdownOut, markdown);
  }

  process.stdout.write(`Generated ${args.out}\n`);
}

const currentFile = fileURLToPath(import.meta.url);
const invokedFile = process.argv[1] ? path.resolve(process.argv[1]) : "";

if (currentFile === invokedFile) {
  runCli().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  });
}
