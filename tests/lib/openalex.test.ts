import { describe, expect, it, vi } from "vitest";

import {
  fetchOpenAlexProfile,
  mapOpenAlexProfile,
  normalizeOpenAlexAuthorId
} from "../../src/lib/openalex.js";

describe("normalizeOpenAlexAuthorId", () => {
  it("accepts raw IDs and OpenAlex URLs", () => {
    expect(normalizeOpenAlexAuthorId("A1234567890")).toBe("A1234567890");
    expect(normalizeOpenAlexAuthorId("https://openalex.org/A1234567890")).toBe("A1234567890");
    expect(normalizeOpenAlexAuthorId("https://api.openalex.org/authors/A1234567890")).toBe(
      "A1234567890"
    );
  });

  it("rejects invalid IDs", () => {
    expect(() => normalizeOpenAlexAuthorId("not-an-author")).toThrow(/Invalid OpenAlex/);
  });
});

describe("mapOpenAlexProfile", () => {
  it("normalizes author and work responses into ProfileData", () => {
    const profile = mapOpenAlexProfile(
      {
        id: "https://openalex.org/A1234567890",
        display_name: "Grace Hopper",
        orcid: "https://orcid.org/0000-0002-1825-0097",
        works_count: 12,
        cited_by_count: 345,
        summary_stats: { h_index: 8 },
        counts_by_year: [{ year: 2024, works_count: 2, cited_by_count: 44 }],
        last_known_institutions: [{ display_name: "Compiler Lab" }],
        topics: [{ display_name: "Programming languages", score: 99 }]
      },
      {
        results: [
          {
            id: "https://openalex.org/W1",
            display_name: "A paper about compilers",
            publication_year: 2024,
            doi: "https://doi.org/10.0000/demo",
            primary_topic: { display_name: "Software engineering" }
          }
        ]
      },
      "2026-06-01"
    );

    expect(profile).toMatchObject({
      authorName: "Grace Hopper",
      institution: "Compiler Lab",
      orcid: "0000-0002-1825-0097",
      openAlexId: "A1234567890",
      worksCount: 12,
      citedByCount: 345,
      hIndex: 8,
      sourceDate: "2026-06-01"
    });
    expect(profile.recentPapers[0]).toEqual({
      title: "A paper about compilers",
      year: 2024,
      url: "https://doi.org/10.0000/demo"
    });
    expect(profile.topics).toContain("Programming languages");
  });
});

describe("fetchOpenAlexProfile", () => {
  it("requires an API key", async () => {
    await expect(fetchOpenAlexProfile("A1234567890", undefined)).rejects.toThrow(
      /OPENALEX_API_KEY/
    );
  });

  it("fetches author and recent work data with an API key", async () => {
    const fetchImpl = vi.fn(async (url: string) => {
      if (url.includes("/authors/")) {
        return new Response(
          JSON.stringify({
            id: "https://openalex.org/A1234567890",
            display_name: "Katherine Johnson",
            works_count: 3,
            cited_by_count: 90,
            summary_stats: { h_index: 3 },
            counts_by_year: []
          }),
          { status: 200 }
        );
      }

      return new Response(
        JSON.stringify({
          results: [
            {
              id: "https://openalex.org/W2",
              display_name: "Orbital computation notes",
              publication_year: 1962
            }
          ]
        }),
        { status: 200 }
      );
    });

    const profile = await fetchOpenAlexProfile("A1234567890", "test-key", fetchImpl);

    expect(profile.authorName).toBe("Katherine Johnson");
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(fetchImpl.mock.calls[0][0]).toContain("api_key=test-key");
    expect(fetchImpl.mock.calls[1][0]).toContain("filter=author.id%3AA1234567890");
  });
});
