import type { SortMode } from "../../lib/use-photo-store";

interface Props {
  sort: SortMode;
  onSort: (s: SortMode) => void;
  onImport: () => void;
  selectedCount: number;
  totalCount: number;
  onExport: () => void;
}

export function Toolbar({ sort, onSort, onImport, selectedCount, totalCount, onExport }: Props) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--rd-s-3)",
        height: 48,
        padding: "0 var(--rd-s-4)",
        background: "var(--rd-surface-raised)",
        borderBottom: "1px solid var(--rd-hairline)",
        flexShrink: 0,
      }}
    >
      {/* Wordmark */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          aria-hidden
          style={{
            width: 20,
            height: 20,
            borderRadius: 5,
            background: "var(--rd-surface-base)",
            border: "1px solid var(--rd-hairline-strong)",
            display: "grid",
            placeItems: "center",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "var(--rd-accent-primary)",
            }}
          />
        </div>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.01em",
            color: "var(--rd-text-primary)",
          }}
        >
          RawDeck
        </span>
      </div>

      <div
        aria-hidden
        style={{
          width: 1,
          height: 20,
          background: "var(--rd-hairline-strong)",
          margin: "0 var(--rd-s-1)",
        }}
      />

      {/* Import button */}
      <button
        onClick={onImport}
        style={btnStyle("primary")}
      >
        Import folder
        <span style={{ ...mono(), marginLeft: 6, opacity: 0.7 }}>⌘O</span>
      </button>

      <div style={{ flex: 1 }} />

      {/* Sort selector */}
      <div style={{ display: "flex", alignItems: "center", gap: "var(--rd-s-2)" }}>
        <span style={{ ...labelStyle() }}>Sort</span>
        <SortDropdown sort={sort} onSort={onSort} />
      </div>

      <div
        aria-hidden
        style={{
          width: 1,
          height: 20,
          background: "var(--rd-hairline-strong)",
          margin: "0 var(--rd-s-1)",
        }}
      />

      {/* Selection indicator + export */}
      <span style={{ ...mono(), color: "var(--rd-text-secondary)" }}>
        {selectedCount > 0 ? `${selectedCount} selected` : `${totalCount} photos`}
      </span>
      <button
        onClick={onExport}
        disabled={selectedCount === 0}
        style={{
          ...btnStyle("secondary"),
          opacity: selectedCount === 0 ? 0.4 : 1,
          cursor: selectedCount === 0 ? "not-allowed" : "pointer",
        }}
      >
        Open in Pixelmator
        <span style={{ ...mono(), marginLeft: 6, opacity: 0.7 }}>⌘⇧O</span>
      </button>
    </header>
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
        background: "var(--rd-surface-elevated)",
        border: "1px solid var(--rd-hairline-strong)",
        borderRadius: "var(--rd-radius-md)",
        color: "var(--rd-text-primary)",
        fontFamily: "var(--rd-font-sans)",
        fontSize: 12,
        padding: "4px 28px 4px 10px",
        cursor: "pointer",
        backgroundImage:
          "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'><path d='M2 4l3 3 3-3' fill='none' stroke='%23A8A8B0' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/></svg>\")",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 8px center",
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

function btnStyle(variant: "primary" | "secondary"): React.CSSProperties {
  if (variant === "primary") {
    return {
      background: "var(--rd-accent-primary)",
      color: "var(--rd-surface-base)",
      border: "1px solid var(--rd-accent-primary)",
      borderRadius: "var(--rd-radius-md)",
      padding: "6px 12px",
      fontSize: 12,
      fontWeight: 600,
      cursor: "pointer",
      display: "inline-flex",
      alignItems: "center",
    };
  }
  return {
    background: "var(--rd-surface-elevated)",
    color: "var(--rd-text-primary)",
    border: "1px solid var(--rd-hairline-strong)",
    borderRadius: "var(--rd-radius-md)",
    padding: "6px 12px",
    fontSize: 12,
    fontWeight: 500,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
  };
}

function mono(): React.CSSProperties {
  return {
    fontFamily: "var(--rd-font-mono)",
    fontSize: 10,
    letterSpacing: "0.04em",
  };
}

function labelStyle(): React.CSSProperties {
  return {
    color: "var(--rd-text-tertiary)",
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  };
}