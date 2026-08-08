import type { SortMode } from "../../lib/use-photo-store";

interface Props {
  sort: SortMode;
  onSort: (s: SortMode) => void;
  onImport: () => void;
  selectedCount: number;
  totalCount: number;
  onExport: () => void;
}

/**
 * Toolbar — pro-tool shape, not SaaS shape.
 *
 * Rules:
 *  - NO rounded-pill primary buttons. The CTA is text + a hotkey hint.
 *  - Wordmark is uppercased + tracked, not a "logo + dot + label" pair.
 *  - The accent blue is reserved for active state, not for "I'm a button".
 *  - One text size everywhere (11px mono) except the wordmark.
 *  - Heavy use of thin dividers (1px hairlines) instead of cards.
 */
export function Toolbar({ sort, onSort, onImport, selectedCount, totalCount, onExport }: Props) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 0,
        height: 32,
        padding: "0 var(--rd-s-4)",
        background: "var(--rd-surface-raised)",
        borderBottom: "1px solid var(--rd-hairline)",
        flexShrink: 0,
      }}
    >
      {/* Wordmark — single uppercase tracked label */}
      <span
        style={{
          fontFamily: "var(--rd-font-mono)",
          fontSize: 10,
          fontWeight: 600,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "var(--rd-text-primary)",
        }}
      >
        RawDeck
      </span>

      <Divider />

      {/* Import — text button, hotkey hint */}
      <ToolButton onClick={onImport} hotkey="⌘O" primary>
        Import
      </ToolButton>

      <Divider />

      {/* Section label for sort */}
      <SectionLabel>Sort</SectionLabel>
      <SortDropdown sort={sort} onSort={onSort} />

      <div style={{ flex: 1 }} />

      {/* Selection status — mono number */}
      <span
        style={{
          fontFamily: "var(--rd-font-mono)",
          fontSize: 10,
          letterSpacing: "0.04em",
          color: selectedCount > 0 ? "var(--rd-text-primary)" : "var(--rd-text-tertiary)",
        }}
      >
        {selectedCount > 0 ? `${selectedCount} / ${totalCount} selected` : `${totalCount} photos`}
      </span>

      <Divider />

      <ToolButton
        onClick={onExport}
        hotkey="⌘⇧O"
        disabled={selectedCount === 0}
        accent
      >
        Open in Pixelmator
      </ToolButton>
    </header>
  );
}

function ToolButton({
  children,
  onClick,
  hotkey,
  disabled,
  primary,
  accent,
}: {
  children: React.ReactNode;
  onClick: () => void;
  hotkey?: string;
  disabled?: boolean;
  primary?: boolean;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: "transparent",
        border: 0,
        padding: "4px 10px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.35 : 1,
        color: primary
          ? "var(--rd-text-primary)"
          : accent
          ? "var(--rd-accent-primary)"
          : "var(--rd-text-secondary)",
        fontFamily: "var(--rd-font-sans)",
        fontSize: 12,
        fontWeight: 500,
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        letterSpacing: "0.01em",
      }}
    >
      {children}
      {hotkey && (
        <span
          style={{
            fontFamily: "var(--rd-font-mono)",
            fontSize: 9,
            color: "var(--rd-text-tertiary)",
            letterSpacing: "0.04em",
          }}
        >
          {hotkey}
        </span>
      )}
    </button>
  );
}

function SortDropdown({ sort, onSort }: { sort: SortMode; onSort: (s: SortMode) => void }) {
  const labels: Record<SortMode, string> = {
    filename: "Filename",
    ratingDesc: "Rating ↓",
    ratingAsc: "Rating ↑",
  };
  return (
    <select
      value={sort}
      onChange={(e) => onSort(e.target.value as SortMode)}
      style={{
        appearance: "none",
        WebkitAppearance: "none",
        MozAppearance: "none",
        background: "transparent",
        border: 0,
        color: "var(--rd-text-secondary)",
        fontFamily: "var(--rd-font-mono)",
        fontSize: 10,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        padding: "4px 14px 4px 4px",
        cursor: "pointer",
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 10 10'><path d='M2 4l3 3 3-3' fill='none' stroke='%23A8A8B0' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/></svg>\")",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 4px center",
      }}
    >
      {(["filename", "ratingDesc", "ratingAsc"] as SortMode[]).map((s) => (
        <option key={s} value={s} style={{ background: "var(--rd-surface-elevated)" }}>
          {labels[s]}
        </option>
      ))}
    </select>
  );
}

function Divider() {
  return (
    <span
      aria-hidden
      style={{
        display: "inline-block",
        width: 1,
        height: 16,
        background: "var(--rd-hairline-strong)",
        margin: "0 var(--rd-s-3)",
      }}
    />
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontFamily: "var(--rd-font-mono)",
        fontSize: 9,
        fontWeight: 600,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: "var(--rd-text-tertiary)",
        padding: "0 var(--rd-s-2) 0 0",
      }}
    >
      {children}
    </span>
  );
}