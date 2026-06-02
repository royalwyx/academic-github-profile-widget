export type ThemeName = "light" | "dark";

export interface YearCount {
  year: number;
  worksCount: number;
  citedByCount: number;
}

export interface RecentPaper {
  title: string;
  year: number;
  url?: string;
}

export interface ProfileData {
  authorName: string;
  institution?: string;
  orcid?: string;
  openAlexId: string;
  worksCount: number;
  citedByCount: number;
  hIndex: number;
  countsByYear: YearCount[];
  recentPapers: RecentPaper[];
  topics: string[];
  sourceDate: string;
  sourceName?: string;
}

export interface SectionVisibility {
  metrics: boolean;
  sparkline: boolean;
  recentPapers: boolean;
  topics: boolean;
  source: boolean;
}

export interface WidgetOptions {
  theme?: ThemeName;
  accent?: string;
  width?: number;
  sections?: Partial<SectionVisibility>;
}
