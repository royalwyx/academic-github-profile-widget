import type { ProfileData, RecentPaper, YearCount } from "./types.js";

export interface OpenAlexAuthorResponse {
  id: string;
  display_name: string;
  orcid?: string | null;
  works_count?: number;
  cited_by_count?: number;
  counts_by_year?: Array<{
    year: number;
    works_count?: number;
    cited_by_count?: number;
  }>;
  summary_stats?: {
    h_index?: number;
  };
  last_known_institution?: {
    display_name?: string;
  } | null;
  last_known_institutions?: Array<{
    display_name?: string;
  }>;
  affiliations?: Array<{
    institution?: {
      display_name?: string;
    };
  }>;
  topics?: Array<{
    display_name?: string;
    score?: number;
  }>;
  x_concepts?: Array<{
    display_name?: string;
    score?: number;
  }>;
}

export interface OpenAlexWorksResponse {
  results?: Array<{
    id: string;
    display_name?: string;
    title?: string;
    publication_year?: number;
    doi?: string | null;
    primary_topic?: {
      display_name?: string;
    } | null;
  }>;
}

interface FetchLike {
  (input: string, init?: RequestInit): Promise<Response>;
}

export function normalizeOpenAlexAuthorId(input: string): string {
  const trimmed = input.trim();
  const withoutApiPrefix = trimmed.replace(/^https:\/\/api\.openalex\.org\/authors\//i, "");
  const withoutWebPrefix = withoutApiPrefix.replace(/^https:\/\/openalex\.org\//i, "");
  const normalized = withoutWebPrefix.replace(/\/$/, "").toUpperCase();

  if (!/^A\d+$/.test(normalized)) {
    throw new Error(`Invalid OpenAlex author ID: "${input}". Expected a value like A1234567890.`);
  }

  return normalized;
}

function getInstitution(author: OpenAlexAuthorResponse): string | undefined {
  return (
    author.last_known_institutions?.find((institution) => institution.display_name)?.display_name ??
    author.last_known_institution?.display_name ??
    author.affiliations?.find((affiliation) => affiliation.institution?.display_name)?.institution
      ?.display_name
  );
}

function getTopics(author: OpenAlexAuthorResponse, works: OpenAlexWorksResponse): string[] {
  const fromAuthor = (author.topics ?? author.x_concepts ?? [])
    .filter((topic) => topic.display_name)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .map((topic) => topic.display_name as string);

  const fromWorks =
    works.results
      ?.map((work) => work.primary_topic?.display_name)
      .filter((topic): topic is string => Boolean(topic)) ?? [];

  return [...new Set([...fromAuthor, ...fromWorks])].slice(0, 6);
}

function getCountsByYear(author: OpenAlexAuthorResponse): YearCount[] {
  return (author.counts_by_year ?? [])
    .map((count) => ({
      year: count.year,
      worksCount: count.works_count ?? 0,
      citedByCount: count.cited_by_count ?? 0
    }))
    .sort((a, b) => a.year - b.year)
    .slice(-10);
}

function getRecentPapers(works: OpenAlexWorksResponse): RecentPaper[] {
  return (
    works.results?.map((work) => ({
      title: work.display_name ?? work.title ?? "Untitled work",
      year: work.publication_year ?? new Date().getFullYear(),
      url: work.doi ?? work.id
    })) ?? []
  );
}

async function fetchJson<T>(url: URL, fetchImpl: FetchLike): Promise<T> {
  const response = await fetchImpl(url.toString());

  if (!response.ok) {
    throw new Error(`OpenAlex request failed with ${response.status} ${response.statusText}`);
  }

  return (await response.json()) as T;
}

export function mapOpenAlexProfile(
  author: OpenAlexAuthorResponse,
  works: OpenAlexWorksResponse,
  sourceDate = new Date().toISOString().slice(0, 10)
): ProfileData {
  const openAlexId = normalizeOpenAlexAuthorId(author.id);

  return {
    authorName: author.display_name,
    institution: getInstitution(author),
    orcid: author.orcid?.replace(/^https:\/\/orcid\.org\//i, ""),
    openAlexId,
    worksCount: author.works_count ?? 0,
    citedByCount: author.cited_by_count ?? 0,
    hIndex: author.summary_stats?.h_index ?? 0,
    countsByYear: getCountsByYear(author),
    recentPapers: getRecentPapers(works),
    topics: getTopics(author, works),
    sourceDate,
    sourceName: "OpenAlex"
  };
}

export async function fetchOpenAlexProfile(
  authorId: string,
  apiKey: string | undefined,
  fetchImpl: FetchLike = fetch
): Promise<ProfileData> {
  if (!apiKey) {
    throw new Error("OPENALEX_API_KEY is required for live OpenAlex profile generation.");
  }

  const normalizedAuthorId = normalizeOpenAlexAuthorId(authorId);
  const authorUrl = new URL(`https://api.openalex.org/authors/${normalizedAuthorId}`);
  authorUrl.searchParams.set("api_key", apiKey);

  const worksUrl = new URL("https://api.openalex.org/works");
  worksUrl.searchParams.set("filter", `author.id:${normalizedAuthorId}`);
  worksUrl.searchParams.set("sort", "publication_date:desc");
  worksUrl.searchParams.set("per-page", "3");
  worksUrl.searchParams.set("select", "id,display_name,publication_year,doi,primary_topic");
  worksUrl.searchParams.set("api_key", apiKey);

  const [author, works] = await Promise.all([
    fetchJson<OpenAlexAuthorResponse>(authorUrl, fetchImpl),
    fetchJson<OpenAlexWorksResponse>(worksUrl, fetchImpl)
  ]);

  return mapOpenAlexProfile(author, works);
}
