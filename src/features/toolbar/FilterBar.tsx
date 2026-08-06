interface Props {
  ratingFloor: number;
  exactRating: number;
  hideRejected: boolean;
  rejectsOnly: boolean;
  onSetRatingFloor: (n: number) => void;
  onSetExactRating: (n: number) => void;
  onToggleHideRejected: () => void;
  onToggleRejectsOnly: () => void;
}

/**
 * Filter bar — Lightroom-style. Mirrors FilterBarView.swift exactly:
 * rating floor (★1+ … ★5 only) + reject toggle + "Showing N of M" status.
 * Plus the additions from later commits: "exact star match" filter (★N only)
 * and "Rejects only" filter.
 */
export function FilterBar({
  ratingFloor,
  exactRating,
  hideRejected,
  rejectsOnly,
  onSetRatingFloor,
  onSetExactRating,
  onToggleHideRejected,
  onToggleRejectsOnly,
}: Props) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--rd-s-3)",
        height: 36,
        padding: "0 var(--rd-s-4)",
        background: "var(--rd-surface-base)",
        borderBottom: "1px solid var(--rd-hairline)",
        flexShrink: 0,
      }}
    >
      <span style={{ ...labelStyle() }}>Filter</span>

      {/* Rating floor pills: any, ★1+, ★2+, ★3+, ★4+, ★5 only */}
      <div style={{ display: "flex", gap: 2, padding: 2, background: "var(--rd-surface-raised)", borderRadius: "var(--rd-radius-md)", border: "1px solid var(--rd-hairline)" }}>
        {[
          { v: 0, l: "Any" },
          { v: 1, l: "★1+" },
          { v: 2, l: "★2+" },
          { v: 3, l: "★3+" },
          { v: 4, l: "★4+" },
          { v: 5, l: "★5 only" },
        ].map((p) => (
          <button
            key={p.v}
            onClick={() => onSetRatingFloor(p.v)}
            style={{
              ...pillStyle(ratingFloor === p.v && exactRating === 0),
              fontFamily: "var(--rd-font-mono)",
            }}
          >
            {p.l}
          </button>
        ))}
      </div>

      <span style={{ color: "var(--rd-text-tertiary)", fontSize: 11 }}>·</span>

      {/* Exact rating pills: off, ★1, ★2, …, ★5 */}
      <div style={{ display: "flex", gap: 2, padding: 2, background: "var(--rd-surface-raised)", borderRadius: "var(--rd-radius-md)", border: "1px solid var(--rd-hairline)" }}>
        <button
          onClick={() => onSetExactRating(0)}
          style={{ ...pillStyle(exactRating === 0), fontFamily: "var(--rd-font-mono)" }}
        >
          exact: off
        </button>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onClick={() => onSetExactRating(n)}
            style={{ ...pillStyle(exactRating === n), color: "var(--rd-star-active)" }}
          >
            {"★".repeat(n)}
          </button>
        ))}
      </div>

      <div style={{ flex: 1 }} />

      {/* Reject toggles */}
      <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 11, color: hideRejected ? "var(--rd-text-primary)" : "var(--rd-text-secondary)" }}>
        <input
          type="checkbox"
          checked={hideRejected}
          onChange={onToggleHideRejected}
          style={{ accentColor: "var(--rd-destructive)" }}
        />
        Hide rejected
      </label>
      <label style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer", fontSize: 11, color: rejectsOnly ? "var(--rd-destructive)" : "var(--rd-text-secondary)" }}>
        <input
          type="checkbox"
          checked={rejectsOnly}
          onChange={onToggleRejectsOnly}
          style={{ accentColor: "var(--rd-destructive)" }}
        />
        Rejects only
      </label>
    </div>
  );
}

function pillStyle(active: boolean): React.CSSProperties {
  return {
    background: active ? "var(--rd-accent-primary-dim)" : "transparent",
    border: "1px solid",
    borderColor: active ? "var(--rd-accent-primary)" : "transparent",
    color: active ? "var(--rd-accent-primary)" : "var(--rd-text-secondary)",
    padding: "3px 9px",
    borderRadius: "var(--rd-radius-sm)",
    fontSize: 11,
    fontWeight: active ? 600 : 500,
    cursor: "pointer",
    transition: "all var(--rd-duration-fast) var(--rd-ease)",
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