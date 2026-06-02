import { describe, expect, it } from "vitest";

import { demoProfile } from "../../src/lib/fixture.js";
import { renderProfileSvg } from "../../src/lib/svgRenderer.js";

describe("renderProfileSvg", () => {
  it("renders a GitHub-safe SVG with fixture data", () => {
    const svg = renderProfileSvg(demoProfile);

    expect(svg).toContain("<svg");
    expect(svg).toContain("Dr. Ada Lovelace");
    expect(svg).toContain("1,284");
    expect(svg).not.toContain("<script");
  });

  it("escapes XML content", () => {
    const svg = renderProfileSvg({
      ...demoProfile,
      authorName: "Dr. <Ada> & Friends",
      institution: "Research \"Lab\"",
      topics: ["A&B", "<Unsafe>"]
    });

    expect(svg).toContain("Dr. &lt;Ada&gt; &amp; Friends");
    expect(svg).toContain("Research &quot;Lab&quot;");
    expect(svg).toContain("A&amp;B");
    expect(svg).toContain("&lt;Unsafe&gt;");
  });

  it("applies theme and accent options", () => {
    const svg = renderProfileSvg(demoProfile, { theme: "dark", accent: "#2da44e" });

    expect(svg).toContain('fill="#0d1117"');
    expect(svg).toContain("#2da44e");
  });

  it("falls back when an accent is invalid", () => {
    const svg = renderProfileSvg(demoProfile, { accent: "not-a-color" });

    expect(svg).toContain("#0366d6");
  });
});
