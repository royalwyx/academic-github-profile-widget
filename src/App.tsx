import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clipboard,
  Code2,
  Copy,
  ExternalLink,
  FileCode2,
  FileText,
  GitBranch,
  Github,
  Menu,
  Play,
  Plus,
  Search,
  Shield,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";

import { defaultSections } from "./lib/format.js";
import { demoProfile } from "./lib/fixture.js";
import { createMarkdownEmbed } from "./lib/markdown.js";
import { renderProfileSvg } from "./lib/svgRenderer.js";
import type { SectionVisibility, ThemeName } from "./lib/types.js";

function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function downloadSvg(svg: string): void {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "research-card.svg";
  anchor.click();
  URL.revokeObjectURL(url);
}

async function copyText(value: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
    return;
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
}

function NavItem({
  icon,
  label,
  count,
  active = false
}: {
  icon: React.ReactNode;
  label: string;
  count?: string;
  active?: boolean;
}) {
  return (
    <button className={`repo-nav-item ${active ? "is-active" : ""}`} type="button">
      {icon}
      <span>{label}</span>
      {count ? <span className="nav-count">{count}</span> : null}
    </button>
  );
}

function SectionToggle({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="section-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

export default function App() {
  const [authorId, setAuthorId] = useState(demoProfile.openAlexId);
  const [theme, setTheme] = useState<ThemeName>("light");
  const [accent, setAccent] = useState("#0366d6");
  const [sections, setSections] = useState<SectionVisibility>(defaultSections);
  const [status, setStatus] = useState("Preview ready");

  const previewProfile = useMemo(
    () => ({
      ...demoProfile,
      openAlexId: authorId.trim() || demoProfile.openAlexId
    }),
    [authorId]
  );

  const svg = useMemo(
    () => renderProfileSvg(previewProfile, { theme, accent, sections }),
    [accent, previewProfile, sections, theme]
  );

  const markdown = useMemo(
    () =>
      createMarkdownEmbed(previewProfile, {
        imagePath: "examples/research-card.svg",
        theme,
        accent
      }),
    [accent, previewProfile, theme]
  );

  const dataUrl = useMemo(() => svgDataUrl(svg), [svg]);

  async function copyMarkdown() {
    await copyText(markdown);
    setStatus("Markdown copied");
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="repo-title">
          <button className="icon-button" type="button" aria-label="Open navigation">
            <Menu size={20} />
          </button>
          <Github size={31} className="github-mark" aria-hidden="true" />
          <span className="owner">academic-widgets</span>
          <span className="slash">/</span>
          <strong>academic-github-profile-widget</strong>
        </div>
        <label className="search-box">
          <Search size={17} aria-hidden="true" />
          <span>Type</span>
          <kbd>/</kbd>
          <span>to search</span>
        </label>
        <div className="topbar-actions">
          <button className="icon-button wide" type="button" aria-label="Create new">
            <Plus size={18} />
          </button>
          <button className="icon-button" type="button" aria-label="Issues">
            <CheckCircle2 size={18} />
          </button>
          <button className="icon-button" type="button" aria-label="Pull requests">
            <GitBranch size={18} />
          </button>
          <div className="avatar">AL</div>
        </div>
      </header>

      <nav className="repo-nav" aria-label="Repository">
        <NavItem icon={<Code2 size={17} />} label="Code" active />
        <NavItem icon={<CheckCircle2 size={17} />} label="Issues" count="7" />
        <NavItem icon={<GitBranch size={17} />} label="Pull requests" count="1" />
        <NavItem icon={<BookOpen size={17} />} label="Discussions" />
        <NavItem icon={<Play size={17} />} label="Actions" />
        <NavItem icon={<FileText size={17} />} label="Projects" />
        <NavItem icon={<Shield size={17} />} label="Security" />
        <NavItem icon={<BarChart3 size={17} />} label="Insights" />
      </nav>

      <main className="content-grid">
        <section className="readme-panel" aria-labelledby="readme-title">
          <div className="panel-toolbar">
            <strong>README.md</strong>
            <div className="toolbar-icons">
              <FileCode2 size={17} />
              <Clipboard size={17} />
            </div>
          </div>
          <div className="readme-body">
            <h1 id="readme-title">Academic GitHub Profile Widget</h1>
            <p className="lead">
              A clean, code-native SVG widget to showcase scholarly impact on your GitHub
              profile or README.
            </p>

            <h2>Preview</h2>
            <p>Embed this widget in your README to highlight your research profile.</p>
            <div className="widget-frame">
              <img src={dataUrl} alt="Academic profile widget preview" />
            </div>

            <h2>Embed</h2>
            <p>Copy the Markdown below into your README.md.</p>
            <pre className="markdown-box">
              <code>{markdown}</code>
              <button
                className="copy-mini"
                type="button"
                aria-label="Copy embed Markdown"
                onClick={copyMarkdown}
              >
                <Copy size={17} />
              </button>
            </pre>

            <div className="use-cases">
              <h2>Use cases</h2>
              <ul>
                <li>Pin live publication metrics to a GitHub profile README.</li>
                <li>Add researcher context to lab software repositories.</li>
                <li>Include scholarly impact evidence in reproducibility artifacts.</li>
              </ul>
            </div>
          </div>
        </section>

        <aside className="demo-panel" aria-label="Widget demo">
          <h2>Widget Demo</h2>
          <p className="muted">Configure your widget and generate the SVG.</p>

          <label className="field">
            <span>Author ID</span>
            <input value={authorId} onChange={(event) => setAuthorId(event.target.value)} />
            <small>OpenAlex Author ID, e.g. A1234567890</small>
          </label>

          <fieldset className="control-group">
            <legend>Theme</legend>
            <label>
              <input
                type="radio"
                name="theme"
                value="light"
                checked={theme === "light"}
                onChange={() => setTheme("light")}
              />
              <span>Light</span>
            </label>
            <label>
              <input
                type="radio"
                name="theme"
                value="dark"
                checked={theme === "dark"}
                onChange={() => setTheme("dark")}
              />
              <span>Dark</span>
            </label>
          </fieldset>

          <label className="field">
            <span>Accent</span>
            <div className="accent-row">
              <input
                aria-label="Accent color picker"
                type="color"
                value={accent}
                onChange={(event) => setAccent(event.target.value)}
              />
              <input
                aria-label="Accent color value"
                value={accent}
                onChange={(event) => setAccent(event.target.value)}
              />
            </div>
            <small>Any hex color, e.g. #0366d6</small>
          </label>

          <div className="sections-box">
            <strong>Show sections</strong>
            <SectionToggle
              label="Metrics (works, citations, h-index)"
              checked={sections.metrics}
              onChange={(checked) => setSections((value) => ({ ...value, metrics: checked }))}
            />
            <SectionToggle
              label="Publications by year"
              checked={sections.sparkline}
              onChange={(checked) => setSections((value) => ({ ...value, sparkline: checked }))}
            />
            <SectionToggle
              label="Recent papers"
              checked={sections.recentPapers}
              onChange={(checked) =>
                setSections((value) => ({ ...value, recentPapers: checked }))
              }
            />
            <SectionToggle
              label="Topics"
              checked={sections.topics}
              onChange={(checked) => setSections((value) => ({ ...value, topics: checked }))}
            />
            <SectionToggle
              label="Source line"
              checked={sections.source}
              onChange={(checked) => setSections((value) => ({ ...value, source: checked }))}
            />
          </div>

          <button
            className="primary-action"
            type="button"
            onClick={() => {
              downloadSvg(svg);
              setStatus("SVG downloaded");
            }}
          >
            <Code2 size={17} />
            Generate SVG
          </button>
          <button className="secondary-action" type="button" onClick={copyMarkdown}>
            <FileText size={17} />
            Copy Markdown
          </button>

          <div className="status-line">
            <Sparkles size={15} />
            <span>{status}</span>
          </div>

          <section className="preview-card" aria-label="Preview SVG">
            <div className="preview-card-head">
              <strong>Preview SVG</strong>
              <a href={dataUrl} target="_blank" rel="noreferrer">
                Open in new tab
                <ExternalLink size={14} />
              </a>
            </div>
            <img src={dataUrl} alt="Small academic profile SVG preview" />
          </section>
        </aside>
      </main>
    </div>
  );
}
