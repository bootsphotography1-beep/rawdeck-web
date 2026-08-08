import { useEffect, useState } from "react";

interface Props {
  visibleCount: number;
  totalCount: number;
  selectedCount: number;
  rejectedCount: number;
  toast: string | null;
  decodedCount: number;
}

/**
 * Status bar — pro-tool bottom strip.
 * Pure data. No motivational tagline. No brand reminder.
 */
export function StatusBar({ visibleCount, totalCount, selectedCount, rejectedCount, toast, decodedCount }: Props) {
  return (
    <footer
      style={{
        display: "flex",
        alignItems: "center",
        gap: 0,
        height: 22,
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
      <Stat label="visible" value={visibleCount} accent={visibleCount !== totalCount ? "active" : undefined} />
      <Stat label="kept" value={selectedCount} accent={selectedCount > 0 ? "active" : undefined} />
      <Stat label="rejected" value={rejectedCount} accent={rejectedCount > 0 ? "destructive" : undefined} />
      <Stat label="total" value={totalCount} />

      <div style={{ flex: 1 }} />

      {toast ? (
        <span style={{ color: "var(--rd-text-primary)", fontFamily: "var(--rd-font-mono)", fontSize: 10 }}>
          {toast}
        </span>
      ) : (
        <span style={{ color: "var(--rd-text-tertiary)" }}>
          {decodedCount} decoded in cache
        </span>
      )}
    </footer>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: "active" | "destructive" }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "0 var(--rd-s-3) 0 0" }}>
      <span style={{ color: "var(--rd-text-tertiary)" }}>{label}</span>
      <span
        style={{
          color:
            accent === "active"
              ? "var(--rd-accent-primary)"
              : accent === "destructive"
              ? "var(--rd-destructive)"
              : "var(--rd-text-primary)",
          fontWeight: 500,
        }}
      >
        {value}
      </span>
    </span>
  );
}

export function useToast() {
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);
  return { toast, setToast };
}