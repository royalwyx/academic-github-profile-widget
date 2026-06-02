import { defaultSections, escapeXml, formatNumber, sanitizeHexColor, truncateText } from "./format.js";
import type { ProfileData, SectionVisibility, WidgetOptions } from "./types.js";

interface ThemeTokens {
  background: string;
  border: string;
  divider: string;
  text: string;
  muted: string;
  subtle: string;
  chipFill: string;
  chipBorder: string;
  code: string;
  shadow: string;
}

const themes: Record<"light" | "dark", ThemeTokens> = {
  light: {
    background: "#ffffff",
    border: "#d0d7de",
    divider: "#d8dee4",
    text: "#24292f",
    muted: "#57606a",
    subtle: "#f6f8fa",
    chipFill: "#f6f8ff",
    chipBorder: "#a9c7ff",
    code: "#0969da",
    shadow: "rgba(27, 31, 36, 0.06)"
  },
  dark: {
    background: "#0d1117",
    border: "#30363d",
    divider: "#30363d",
    text: "#f0f6fc",
    muted: "#8b949e",
    subtle: "#161b22",
    chipFill: "#111d2f",
    chipBorder: "#1f6feb",
    code: "#58a6ff",
    shadow: "rgba(1, 4, 9, 0.3)"
  }
};

function mergeSections(sections: WidgetOptions["sections"]): SectionVisibility {
  return { ...defaultSections, ...sections };
}

function metricIcon(kind: "works" | "citations" | "hindex", color: string): string {
  if (kind === "works") {
    return `<path d="M18 21H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2Z" fill="none" stroke="${color}" stroke-width="1.7"/><path d="M14 3v6h6" fill="none" stroke="${color}" stroke-width="1.7"/>`;
  }

  if (kind === "citations") {
    return `<path d="M7 8h4v4c0 3-1.5 5-4.5 6" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/><path d="M15 8h4v4c0 3-1.5 5-4.5 6" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
  }

  return `<path d="M5 19V9" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/><path d="M12 19V5" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/><path d="M19 19v-7" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/><path d="M3 19h18" stroke="${color}" stroke-width="1.8" stroke-linecap="round"/>`;
}

function renderSparkline(profile: ProfileData, tokens: ThemeTokens, accent: string): string {
  const counts = [...profile.countsByYear].sort((a, b) => a.year - b.year);
  const values = counts.map((count) => count.worksCount);
  const max = Math.max(1, ...values);
  const startX = 652;
  const baseY = 251;
  const barWidth = 8;
  const gap = 7;
  const maxHeight = 47;
  const bars = counts
    .map((count, index) => {
      const height = Math.max(5, Math.round((count.worksCount / max) * maxHeight));
      const x = startX + index * (barWidth + gap);
      const y = baseY - height;
      return `<rect x="${x}" y="${y}" width="${barWidth}" height="${height}" rx="2" fill="${accent}" opacity="${0.48 + index / Math.max(24, counts.length * 2)}"><title>${count.year}: ${count.worksCount} works</title></rect>`;
    })
    .join("");

  const firstYear = counts.at(0)?.year ?? "";
  const lastYear = counts.at(-1)?.year ?? "";

  return `
    <g aria-label="Publications by year">
      <text x="650" y="194" fill="${tokens.text}" font-size="13" font-weight="650">Publications by year</text>
      <line x1="650" y1="257" x2="860" y2="257" stroke="${tokens.divider}" stroke-width="1"/>
      ${bars}
      <text x="650" y="272" fill="${tokens.muted}" font-size="11">${escapeXml(firstYear)}</text>
      <text x="833" y="272" fill="${tokens.muted}" font-size="11">${escapeXml(lastYear)}</text>
    </g>
  `;
}

function renderMetric(
  x: number,
  kind: "works" | "citations" | "hindex",
  value: string,
  label: string,
  tokens: ThemeTokens,
  accent: string
): string {
  return `
    <g transform="translate(${x} 0)">
      <svg x="0" y="209" width="25" height="25" viewBox="0 0 24 24" aria-hidden="true">
        ${metricIcon(kind, tokens.muted)}
      </svg>
      <text x="70" y="222" fill="${accent}" font-size="25" font-weight="750" text-anchor="middle">${escapeXml(value)}</text>
      <text x="70" y="249" fill="${tokens.text}" font-size="13" text-anchor="middle">${escapeXml(label)}</text>
    </g>
  `;
}

function chipWidth(label: string): number {
  return Math.max(55, Math.min(156, label.length * 7.2 + 22));
}

function renderTopics(profile: ProfileData, tokens: ThemeTokens): string {
  const chips = profile.topics.slice(0, 6);
  let x = 512;
  let y = 332;

  return chips
    .map((topic) => {
      const safeTopic = truncateText(topic, 24);
      const width = chipWidth(safeTopic);
      if (x + width > 850) {
        x = 512;
        y += 36;
      }
      const chip = `
        <g>
          <rect x="${x}" y="${y}" width="${width}" height="27" rx="5" fill="${tokens.chipFill}" stroke="${tokens.chipBorder}"/>
          <text x="${x + 12}" y="${y + 18}" fill="${tokens.code}" font-size="12">${escapeXml(safeTopic)}</text>
        </g>
      `;
      x += width + 9;
      return chip;
    })
    .join("");
}

function renderRecentPapers(profile: ProfileData, tokens: ThemeTokens): string {
  return profile.recentPapers
    .slice(0, 3)
    .map((paper, index) => {
      const y = 354 + index * 28;
      const title = truncateText(paper.title, 43);
      return `
        <g>
          <path d="M119 ${y - 10}h9l5 5v12h-14Z" fill="none" stroke="${tokens.muted}" stroke-width="1.3"/>
          <path d="M128 ${y - 10}v5h5" fill="none" stroke="${tokens.muted}" stroke-width="1.3"/>
          <text x="143" y="${y}" fill="${tokens.code}" font-size="13">${escapeXml(title)}</text>
          <text x="444" y="${y}" fill="${tokens.muted}" font-size="13" text-anchor="end">${escapeXml(paper.year)}</text>
        </g>
      `;
    })
    .join("");
}

function renderAvatar(profile: ProfileData, tokens: ThemeTokens, accent: string): string {
  const initials = profile.authorName
    .replace(/^dr\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return `
    <g aria-label="Author avatar">
      <circle cx="150" cy="95" r="43" fill="${tokens.subtle}" stroke="${tokens.border}" stroke-width="2"/>
      <circle cx="150" cy="88" r="16" fill="none" stroke="${tokens.text}" stroke-width="2"/>
      <path d="M122 133c7-19 49-19 56 0" fill="none" stroke="${tokens.text}" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M174 80c9 6 11 20 3 31" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
      <text x="150" y="159" fill="${tokens.muted}" font-size="11" font-weight="700" text-anchor="middle">${escapeXml(initials)}</text>
    </g>
  `;
}

export function renderProfileSvg(profile: ProfileData, options: WidgetOptions = {}): string {
  const theme = options.theme ?? "light";
  const tokens = themes[theme];
  const accent = sanitizeHexColor(options.accent);
  const width = options.width ?? 920;
  const sections = mergeSections(options.sections);
  const height = sections.recentPapers || sections.topics ? 468 : 315;
  const dividerY = sections.recentPapers || sections.topics ? 300 : 278;
  const sourceDate = profile.sourceDate || new Date().toISOString().slice(0, 10);
  const sourceName = profile.sourceName ?? "OpenAlex";
  const safeOrcid = profile.orcid?.replace(/^https:\/\/orcid\.org\//i, "");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 920 ${height}" role="img" aria-labelledby="title desc" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif">
  <title id="title">${escapeXml(profile.authorName)} academic profile widget</title>
  <desc id="desc">GitHub README widget with works, citations, h-index, recent papers, topics, and OpenAlex source metadata.</desc>
  <defs>
    <filter id="shadow" x="-2%" y="-5%" width="104%" height="112%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="${tokens.shadow}" flood-opacity="1"/>
    </filter>
  </defs>
  <rect x="1" y="1" width="918" height="${height - 2}" rx="7" fill="${tokens.background}" stroke="${accent}" stroke-width="1.4" filter="url(#shadow)"/>
  ${renderAvatar(profile, tokens, accent)}
  <text x="224" y="78" fill="${accent}" font-size="28" font-weight="760">${escapeXml(truncateText(profile.authorName, 32))}</text>
  <text x="224" y="106" fill="${tokens.text}" font-size="15">${escapeXml(truncateText(profile.institution ?? "Independent researcher", 58))}</text>
  ${
    safeOrcid
      ? `<circle cx="232" cy="140" r="10" fill="#8cc63f"/><text x="232" y="144" fill="#ffffff" font-size="10" font-weight="800" text-anchor="middle">iD</text><text x="252" y="145" fill="${tokens.text}" font-size="13">ORCID: ${escapeXml(safeOrcid)}</text><line x1="451" y1="127" x2="451" y2="151" stroke="${tokens.divider}"/>`
      : ""
  }
  <text x="${safeOrcid ? 474 : 224}" y="145" fill="${tokens.text}" font-size="13">OpenAlex Author ID: ${escapeXml(profile.openAlexId)}</text>
  <text x="774" y="145" fill="${tokens.muted}" font-size="21" font-family="Georgia, serif" font-weight="700">A</text>
  <line x1="104" y1="170" x2="864" y2="170" stroke="${tokens.divider}" stroke-width="1"/>
  ${
    sections.metrics
      ? `${renderMetric(121, "works", formatNumber(profile.worksCount), "works", tokens, accent)}
  <line x1="252" y1="203" x2="252" y2="262" stroke="${tokens.divider}"/>
  ${renderMetric(293, "citations", formatNumber(profile.citedByCount), "citations", tokens, accent)}
  <line x1="431" y1="203" x2="431" y2="262" stroke="${tokens.divider}"/>
  ${renderMetric(472, "hindex", formatNumber(profile.hIndex), "h-index", tokens, accent)}`
      : ""
  }
  ${sections.sparkline ? `<line x1="615" y1="196" x2="615" y2="266" stroke="${tokens.divider}"/>${renderSparkline(profile, tokens, accent)}` : ""}
  ${
    sections.recentPapers || sections.topics
      ? `<line x1="104" y1="${dividerY}" x2="864" y2="${dividerY}" stroke="${tokens.divider}" stroke-width="1"/>`
      : ""
  }
  ${
    sections.recentPapers
      ? `<text x="112" y="326" fill="${tokens.text}" font-size="15" font-weight="700">Recent papers</text>
  ${renderRecentPapers(profile, tokens)}`
      : ""
  }
  ${sections.recentPapers && sections.topics ? `<line x1="468" y1="320" x2="468" y2="416" stroke="${tokens.divider}"/>` : ""}
  ${
    sections.topics
      ? `<text x="512" y="326" fill="${tokens.text}" font-size="15" font-weight="700">Topics</text>
  ${renderTopics(profile, tokens)}`
      : ""
  }
  ${
    sections.source
      ? `<line x1="104" y1="${height - 45}" x2="864" y2="${height - 45}" stroke="${tokens.divider}" stroke-width="1"/>
  <text x="104" y="${height - 20}" fill="${tokens.muted}" font-size="12">Source: ${escapeXml(sourceName)} (${escapeXml(sourceDate)})</text>
  <text x="864" y="${height - 20}" fill="${tokens.muted}" font-size="12" text-anchor="end">Generated by <tspan fill="${tokens.code}">Academic GitHub Profile Widget</tspan></text>`
      : ""
  }
</svg>
`;
}
