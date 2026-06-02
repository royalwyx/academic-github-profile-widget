import type { SectionVisibility } from "./types.js";

export const defaultSections: SectionVisibility = {
  metrics: true,
  sparkline: true,
  recentPapers: true,
  topics: true,
  source: true
};

export function escapeXml(value: string | number | undefined | null): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function truncateText(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

export function sanitizeHexColor(value: string | undefined, fallback = "#0366d6"): string {
  if (!value) {
    return fallback;
  }

  const trimmed = value.trim();
  const normalized = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;

  if (/^#[0-9a-fA-F]{6}$/.test(normalized)) {
    return normalized.toLowerCase();
  }

  return fallback;
}

export function slugFromOpenAlexId(value: string): string {
  return value.replace(/^https:\/\/openalex\.org\//i, "");
}
