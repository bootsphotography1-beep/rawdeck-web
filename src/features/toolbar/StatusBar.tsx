import { useEffect, useState } from "react";

interface Props {
  visibleCount: number;
  totalCount: number;
  selectedCount: number;
  toast: string | null;
  decodedCount: number;
}

/**
 * Status bar — mirrors the bottom strip in ContentView.swift.
 * Adds the decode-budget counter (web-specific affordance).
 */
export function StatusBar({ visibleCount, totalCount, selectedCount, toast, decodedCount }: Props) {
  return (
    <footer
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--rd-s-3)",
        height: 24,
        padding: "0 var(--rd-s-4)",
        background: "var(--rd-surface-base)",
        borderTop: "1px solid var(--rd-hairline)",
        color: "var(--rd-text-tertiary)",
        fontFamily: "var(--rd-font-mono)",
        fontSize: 10,
        letterSpacing: "0.04em",
        flexShrink: 0,
      }}
    >
      <span>
        Showing {visibleCount} of {totalCount}
      </span>
      {selectedCount > 0 && (
        <>
          <span style={{ color: "var(--rd-hairline-strong)" }}>·</span>
          <span style={{ color: "var(--rd-accent-primary)" }}>{selectedCount} selected</span>
        </>
      )}
      <span style={{ color: "var(--rd-hairline-strong)" }}>·</span>
      <span style={{ color: decodedCount > 0 ? "var(--rd-positive)" : "var(--rd-text-tertiary)" }}>
        {decodedCount} in memory
      </span>
      <div style={{ flex: 1 }} />
      {toast && (
        <span style={{ color: "var(--rd-text-secondary)", fontFamily: "var(--rd-font-sans)", fontSize: 11 }}>
          {toast}
        </span>
      )}
      <span style={{ color: "var(--rd-text-tertiary)" }}>RAW culling</span>
    </footer>
  );
}

/**
 * Imperative toast handler (mounted by App, dispatched by Store on actions
 * that have a side-effect the user should see, e.g. "would trash 47 photos").
 */
export function useToast() {
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  return { toast, setToast };
}