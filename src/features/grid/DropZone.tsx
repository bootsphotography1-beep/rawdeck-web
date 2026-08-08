import { useState } from "react";

interface Props {
  onImport: () => void;
  visible: boolean;
}

/**
 * Empty state — NOT a centered modal with a circle icon and a paragraph.
 * That's the LLM default. Pro tools show:
 *   - an empty grid surface (what's about to be filled)
 *   - a one-line status bar message
 *   - keyboard shortcuts that already work
 *
 * The grid IS the empty state. We just add a thin top-of-grid command strip
 * pointing at what to do next. No icon, no paragraph, no "Welcome to".
 */
export function DropZone({ onImport, visible }: Props) {
  const [dragOver, setDragOver] = useState(false);
  if (!visible) return null;
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        onImport();
      }}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 5,
        background: dragOver
          ? "var(--rd-surface-overlay)"
          : "transparent",
        border: dragOver ? "2px dashed var(--rd-accent-primary)" : "none",
        transition: "background var(--rd-duration-fast) var(--rd-ease)",
        pointerEvents: dragOver ? "auto" : "none",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "var(--rd-s-12)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--rd-s-3)",
          padding: "var(--rd-s-2) var(--rd-s-3)",
          background: "var(--rd-surface-raised)",
          border: "1px solid var(--rd-hairline-strong)",
          fontSize: 11,
          color: "var(--rd-text-secondary)",
          fontFamily: "var(--rd-font-mono)",
          letterSpacing: "0.02em",
        }}
      >
        <span style={{ color: "var(--rd-text-tertiary)" }}>no folder loaded</span>
        <span style={{ color: "var(--rd-hairline-strong)" }}>·</span>
        <span>drop a DCIM folder</span>
        <span style={{ color: "var(--rd-hairline-strong)" }}>·</span>
        <span>or press</span>
        <kbd style={kbdStyle()}>⌘O</kbd>
      </div>
    </div>
  );
}

function kbdStyle(): React.CSSProperties {
  return {
    display: "inline-block",
    padding: "1px 5px",
    background: "var(--rd-surface-elevated)",
    border: "1px solid var(--rd-hairline-strong)",
    borderRadius: 2,
    fontFamily: "var(--rd-font-mono)",
    fontSize: 10,
    color: "var(--rd-text-primary)",
  };
}