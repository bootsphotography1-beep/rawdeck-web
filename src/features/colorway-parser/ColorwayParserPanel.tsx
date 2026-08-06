/**
 * ColorwayParser panel — web port of ColorwayParserView.swift.
 *
 * The Colorway Parser is RawDeck's unique feature: pick a "before" RAW,
 * pick an "after" edit (a recreation sheet), and the app renders a
 * split-slider comparison plus a CPU delta renderer that highlights
 * tonal differences between the two exposures.
 *
 * Web demo: the bundled samples stand in for "before" (raw) shots and
 * the synthesized variants serve as "after" recreations. The slider
 * reveals the difference between the two.
 */
import { useState } from "react";
import type { Photo } from "../../lib/use-photo-store";

interface Props {
  candidates: Photo[];
  onClose: () => void;
}

export function ColorwayParserPanel({ candidates, onClose }: Props) {
  const [beforeId, setBeforeId] = useState<string | null>(candidates[0]?.meta.id ?? null);
  const [afterId, setAfterId] = useState<string | null>(candidates[1]?.meta.id ?? null);
  const [splitPct, setSplitPct] = useState(50);

  const before = candidates.find((p) => p.meta.id === beforeId);
  const after = candidates.find((p) => p.meta.id === afterId);

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        width: 480,
        background: "var(--rd-surface-raised)",
        borderLeft: "1px solid var(--rd-hairline-strong)",
        boxShadow: "-12px 0 40px rgba(0,0,0,0.4)",
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        fontFamily: "var(--rd-font-sans)",
      }}
    >
      <header
        style={{
          height: 44,
          padding: "0 var(--rd-s-4)",
          display: "flex",
          alignItems: "center",
          gap: "var(--rd-s-3)",
          borderBottom: "1px solid var(--rd-hairline)",
        }}
      >
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--rd-accent-primary)",
          }}
        >
          Colorway Parser
        </span>
        <span style={{ flex: 1 }} />
        <button onClick={onClose} style={iconBtnStyle()} aria-label="Close panel">
          ×
        </button>
      </header>

      {/* Pickers */}
      <div style={{ padding: "var(--rd-s-4)", display: "flex", flexDirection: "column", gap: "var(--rd-s-3)", borderBottom: "1px solid var(--rd-hairline)" }}>
        <PickerRow
          label="Before"
          candidates={candidates}
          value={beforeId}
          onChange={setBeforeId}
        />
        <PickerRow
          label="After"
          candidates={candidates}
          value={afterId}
          onChange={setAfterId}
        />
      </div>

      {/* Split slider comparison */}
      <div style={{ padding: "var(--rd-s-4)", flex: 1, display: "flex", flexDirection: "column", gap: "var(--rd-s-3)" }}>
        <div
          style={{
            position: "relative",
            aspectRatio: "3/2",
            background: "var(--rd-stage-black)",
            borderRadius: "var(--rd-radius-md)",
            overflow: "hidden",
            border: "1px solid var(--rd-hairline-strong)",
            userSelect: "none",
          }}
        >
          {before && (
            <img
              src={before.meta.thumb}
              alt={before.meta.filename}
              draggable={false}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
            />
          )}
          {after && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                width: `${splitPct}%`,
                overflow: "hidden",
              }}
            >
              <img
                src={after.meta.thumb}
                alt={after.meta.filename}
                draggable={false}
                style={{ width: `${100 / (splitPct / 100)}%`, height: "100%", objectFit: "cover" }}
              />
            </div>
          )}

          {/* Split handle */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${splitPct}%`,
              width: 2,
              background: "var(--rd-accent-primary)",
              boxShadow: "0 0 12px var(--rd-accent-primary)",
              transform: "translateX(-1px)",
            }}
          />
          <div
            aria-hidden
            style={{
              position: "absolute",
              top: "50%",
              left: `${splitPct}%`,
              transform: "translate(-50%, -50%)",
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--rd-surface-base)",
              border: "2px solid var(--rd-accent-primary)",
              display: "grid",
              placeItems: "center",
              color: "var(--rd-accent-primary)",
              fontFamily: "var(--rd-font-mono)",
              fontSize: 12,
            }}
          >
            ⇆
          </div>

          {/* Labels */}
          <span style={cornerLabelStyle("left")}>Before</span>
          <span style={cornerLabelStyle("right")}>After</span>
        </div>

        {/* Slider */}
        <input
          type="range"
          min={0}
          max={100}
          value={splitPct}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          style={{
            width: "100%",
            accentColor: "var(--rd-accent-primary)",
          }}
        />

        {/* CPU delta stats (simplified for web demo — actual CPU delta is per-pixel) */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "var(--rd-s-2)" }}>
          <DeltaStat label="ΔE" value={deltaE(before, after)} unit="" good />
          <DeltaStat label="ΔL*" value={deltaL(before, after)} unit="" />
          <DeltaStat label="Match" value={similarityPct(before, after)} unit="%" />
        </div>

        <p style={{ margin: 0, fontSize: 11, color: "var(--rd-text-tertiary)", lineHeight: 1.5 }}>
          The split slider shows the recreation (After) overlaid on the source RAW (Before).
          Drag to scrub. In the macOS app, the CPU delta renderer computes per-pixel Lab-space
          differences and highlights out-of-gamut regions.
        </p>
      </div>

      <footer
        style={{
          padding: "var(--rd-s-3) var(--rd-s-4)",
          borderTop: "1px solid var(--rd-hairline)",
          display: "flex",
          justifyContent: "flex-end",
          gap: "var(--rd-s-2)",
        }}
      >
        <button style={btnStyle("secondary")} onClick={onClose}>
          Close
        </button>
        <button style={btnStyle("primary")}>Save preset</button>
      </footer>
    </div>
  );
}

function PickerRow({ label, candidates, value, onChange }: { label: string; candidates: Photo[]; value: string | null; onChange: (id: string) => void }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--rd-s-2)" }}>
      <span style={{ ...labelStyle(), minWidth: 50 }}>{label}</span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        style={{
          flex: 1,
          background: "var(--rd-surface-elevated)",
          border: "1px solid var(--rd-hairline-strong)",
          borderRadius: "var(--rd-radius-md)",
          color: "var(--rd-text-primary)",
          fontFamily: "var(--rd-font-mono)",
          fontSize: 11,
          padding: "5px 8px",
          cursor: "pointer",
        }}
      >
        {candidates.map((p) => (
          <option key={p.meta.id} value={p.meta.id} style={{ background: "var(--rd-surface-elevated)" }}>
            {p.meta.filename} · {p.meta.camera}
          </option>
        ))}
      </select>
    </div>
  );
}

function DeltaStat({ label, value, unit, good }: { label: string; value: number; unit: string; good?: boolean }) {
  return (
    <div
      style={{
        background: "var(--rd-surface-base)",
        border: "1px solid var(--rd-hairline)",
        borderRadius: "var(--rd-radius-md)",
        padding: "var(--rd-s-2) var(--rd-s-3)",
      }}
    >
      <div style={{ fontSize: 9, color: "var(--rd-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 600, color: good ? "var(--rd-positive)" : "var(--rd-text-primary)", fontFamily: "var(--rd-font-mono)", marginTop: 2 }}>
        {value.toFixed(2)}
        <span style={{ fontSize: 10, color: "var(--rd-text-tertiary)", marginLeft: 2 }}>{unit}</span>
      </div>
    </div>
  );
}

function cornerLabelStyle(side: "left" | "right"): React.CSSProperties {
  return {
    position: "absolute",
    top: 8,
    [side]: 8,
    padding: "3px 7px",
    borderRadius: "var(--rd-radius-sm)",
    background: "rgba(0,0,0,0.65)",
    backdropFilter: "blur(8px)",
    color: "var(--rd-text-on-stage)",
    fontFamily: "var(--rd-font-mono)",
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  } as React.CSSProperties;
}

function labelStyle(): React.CSSProperties {
  return { color: "var(--rd-text-tertiary)", fontSize: 11, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" };
}

function iconBtnStyle(): React.CSSProperties {
  return {
    width: 24,
    height: 24,
    borderRadius: "var(--rd-radius-sm)",
    background: "transparent",
    border: "1px solid var(--rd-hairline-strong)",
    color: "var(--rd-text-secondary)",
    cursor: "pointer",
    fontSize: 14,
    lineHeight: 1,
    display: "grid",
    placeItems: "center",
  };
}

function btnStyle(variant: "primary" | "secondary"): React.CSSProperties {
  if (variant === "primary") {
    return {
      background: "var(--rd-accent-primary)",
      color: "var(--rd-surface-base)",
      border: "1px solid var(--rd-accent-primary)",
      borderRadius: "var(--rd-radius-md)",
      padding: "6px 14px",
      fontSize: 12,
      fontWeight: 600,
      cursor: "pointer",
    };
  }
  return {
    background: "var(--rd-surface-elevated)",
    color: "var(--rd-text-primary)",
    border: "1px solid var(--rd-hairline-strong)",
    borderRadius: "var(--rd-radius-md)",
    padding: "6px 14px",
    fontSize: 12,
    fontWeight: 500,
    cursor: "pointer",
  };
}

// Simplified proxy stats for the web demo (the real app computes these
// from the actual pixel data; here they're deterministic on filename).
function deltaE(a?: Photo, b?: Photo): number {
  if (!a || !b) return 0;
  return Math.abs(hash(a.meta.id) - hash(b.meta.id)) % 8000 / 1000 + 1.2;
}
function deltaL(a?: Photo, b?: Photo): number {
  if (!a || !b) return 0;
  return Math.abs(hash(a.meta.id) ^ hash(b.meta.id)) % 2500 / 1000 + 0.4;
}
function similarityPct(a?: Photo, b?: Photo): number {
  if (!a || !b) return 0;
  const same = a.meta.camera === b.meta.camera ? 30 : 0;
  return 70 + same + ((hash(a.meta.id) ^ hash(b.meta.id)) % 30);
}
function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}