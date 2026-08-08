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
 * Filter bar — single-row of mono labels + keyboard-shortcut-styled buttons.
 * No more stacked pill bars (that's the "Tailwind component lib" look).
 * Each control is a button that *shows its current state in the type* —
 * active is inverse (white-on-blue), inactive is hairline.
 *
 * The layout is one row, not two. Less chrome, more density.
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
        gap: 0,
        height: 28,
        padding: "0 var(--rd-s-4)",
        background: "var(--rd-surface-base)",
        borderBottom: "1px solid var(--rd-hairline)",
        flexShrink: 0,
        overflowX: "auto",
        whiteSpace: "nowrap",
      }}
    >
      <Label>Rating</Label>
      {[
        { v: 0, l: "any" },
        { v: 1, l: "1+" },
        { v: 2, l: "2+" },
        { v: 3, l: "3+" },
        { v: 4, l: "4+" },
        { v: 5, l: "5 only" },
      ].map((p) => (
        <Key key={p.v} active={ratingFloor === p.v && exactRating === 0} onClick={() => onSetRatingFloor(p.v)}>
          {p.l}
        </Key>
      ))}

      <Sep />

      <Label>Exact</Label>
      {[
        { v: 0, l: "—" },
        { v: 1, l: "★" },
        { v: 2, l: "★★" },
        { v: 3, l: "★★★" },
        { v: 4, l: "★★★★" },
        { v: 5, l: "★★★★★" },
      ].map((p) => (
        <Key key={p.v} active={exactRating === p.v} onClick={() => onSetExactRating(p.v)}>
          {p.l}
        </Key>
      ))}

      <Sep />

      <Toggle label="hide rejected" checked={hideRejected} onToggle={onToggleHideRejected} />
      <Sep />
      <Toggle label="rejects only" checked={rejectsOnly} onToggle={onToggleRejectsOnly} />
    </div>
  );
}

function Key({ children, active, onClick }: { children: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? "var(--rd-accent-primary)" : "transparent",
        color: active ? "var(--rd-surface-base)" : "var(--rd-text-secondary)",
        border: 0,
        padding: "3px 8px",
        margin: "0 1px",
        cursor: "pointer",
        fontFamily: "var(--rd-font-mono)",
        fontSize: 10,
        fontWeight: active ? 600 : 400,
        letterSpacing: "0.02em",
      }}
    >
      {children}
    </button>
  );
}

function Toggle({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: "transparent",
        border: 0,
        padding: "3px 8px",
        cursor: "pointer",
        fontFamily: "var(--rd-font-mono)",
        fontSize: 10,
        letterSpacing: "0.04em",
        color: checked ? "var(--rd-text-primary)" : "var(--rd-text-tertiary)",
      }}
    >
      <span
        aria-hidden
        style={{
          width: 8,
          height: 8,
          background: checked ? "var(--rd-destructive)" : "transparent",
          border: "1px solid var(--rd-text-tertiary)",
        }}
      />
      {label}
    </button>
  );
}

function Label({ children }: { children: React.ReactNode }) {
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

function Sep() {
  return (
    <span
      aria-hidden
      style={{
        display: "inline-block",
        width: 1,
        height: 14,
        background: "var(--rd-hairline-strong)",
        margin: "0 var(--rd-s-2)",
      }}
    />
  );
}