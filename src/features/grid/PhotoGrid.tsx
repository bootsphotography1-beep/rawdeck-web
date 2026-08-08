import { useEffect, useRef } from "react";
import type { Photo } from "../../lib/use-photo-store";
import { ThumbnailCell } from "./ThumbnailCell";

interface Props {
  visible: Photo[];
  selectedIds: Set<string>;
  hoveredId: string | null;
  onHover: (id: string | null) => void;
  onSelect: (id: string, additive: boolean) => void;
  onOpenLightbox: (id: string) => void;
}

/**
 * CSS Grid wrapper for ThumbnailCell. Mirrors SwiftUI's PhotoGridView (LazyVGrid).
 *
 * Virtualization: we render ALL visible cells into the DOM but only the
 * intersection observer-visible ones get an actual <img> src. The
 * useImageLoad scheduler caps concurrent decodes at MAX_PARALLEL=6 and
 * caps attached DOM <img> count at MAX_DOM=12 — so even with 100 cells
 * we never decode more than 6 at once, and never keep more than 12
 * decoded in memory.
 *
 * content-visibility:auto gives the browser permission to skip render
 * work for off-screen cells (an additional speedup).
 */
export function PhotoGrid({ visible, selectedIds, hoveredId, onHover, onSelect, onOpenLightbox }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset scroll on filter change so users start at the top
  useEffect(() => {
    if (containerRef.current) containerRef.current.scrollTop = 0;
  }, [visible.length, visible[0]?.meta.id]);

  return (
    <div
      ref={containerRef}
      style={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        padding: 0,                            // Contact sheet: no padding ring.
        display: "grid",
        // Tighter minmax — photos get bigger and there's less wasted space.
        // Gap is 1px to render the cell's hairline border cleanly.
        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        gap: 1,
        alignContent: "start",
        background: "var(--rd-surface-base)",
      }}
    >
      {visible.map((p, i) => (
        <div
          key={p.meta.id}
          style={{
            // content-visibility:auto — browser can skip layout/paint
            // for off-screen cells until they come close. Big win.
            contentVisibility: "auto",
            containIntrinsicSize: "220px 147px",
          }}
        >
          <ThumbnailCell
            photo={p}
            selected={selectedIds.has(p.meta.id)}
            hovered={hoveredId === p.meta.id}
            onHover={onHover}
            onSelect={onSelect}
            onOpenLightbox={onOpenLightbox}
          />
        </div>
      ))}

      {visible.length === 0 && (
        <div
          style={{
            gridColumn: "1 / -1",
            padding: "var(--rd-s-12)",
            textAlign: "center",
            color: "var(--rd-text-tertiary)",
            fontFamily: "var(--rd-font-mono)",
            fontSize: 12,
          }}
        >
          No photos match the current filter.
        </div>
      )}
    </div>
  );
}