import type { ProfileData } from "./types.js";

export const demoProfile: ProfileData = {
  authorName: "Dr. Ada Lovelace",
  institution: "University of Analytical Engines",
  orcid: "0000-0001-2345-6789",
  openAlexId: "A1234567890",
  worksCount: 42,
  citedByCount: 1284,
  hIndex: 19,
  sourceDate: "2024-05-12",
  sourceName: "OpenAlex fixture",
  countsByYear: [
    { year: 2014, worksCount: 1, citedByCount: 14 },
    { year: 2015, worksCount: 2, citedByCount: 28 },
    { year: 2016, worksCount: 2, citedByCount: 42 },
    { year: 2017, worksCount: 3, citedByCount: 76 },
    { year: 2018, worksCount: 4, citedByCount: 112 },
    { year: 2019, worksCount: 3, citedByCount: 146 },
    { year: 2020, worksCount: 5, citedByCount: 188 },
    { year: 2021, worksCount: 6, citedByCount: 221 },
    { year: 2022, worksCount: 5, citedByCount: 186 },
    { year: 2023, worksCount: 6, citedByCount: 168 },
    { year: 2024, worksCount: 5, citedByCount: 103 }
  ],
  recentPapers: [
    {
      title: "Neural notes for reproducible labs",
      year: 2024,
      url: "https://openalex.org/W0000000001"
    },
    {
      title: "Citation-aware software artifacts",
      year: 2023,
      url: "https://openalex.org/W0000000002"
    },
    {
      title: "Tiny metadata tools for open science",
      year: 2022,
      url: "https://openalex.org/W0000000003"
    }
  ],
  topics: ["Reproducibility", "Open Science", "Research Software", "Metadata", "AI"]
};
