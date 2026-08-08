import type { Photo } from "../../lib/use-photo-store";
import { useImageLoad } from "../../lib/image-loader";

interface Props {
  photo: Photo;
  selected: boolean;
  hovered: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string, additive: boolean) => void;
  onOpenLightbox: (id: string) => void;
}

/**
 * Single grid cell — mirrors SwiftUI's ThumbnailCell.swift.
 *
 * Design discipline:
 *  - Cells touch each other (1px gap). Photos abut, like contact sheets.
 *    This is how every pro tool does it — Lightroom, Photo Mechanic,
 *    Bridge. The "12px gap SaaS card grid" is a web-app tell.
 *  - Selected = left blue rail, not a full outline + glow.
 *  - Hover shows ONLY the reject toggle + rating row, not filename pills,
 *    RAW badges, and three stacked overlays. Restraint.
 *  - Filename appears on the lightbox's meta strip, not duplicated here.
 *  - No scale transform on hover (cells don't move — the data does).
 */
export function ThumbnailCell({ photo, selected, hovered, onHover, onSelect, onOpenLightbox }: Props) {
  const load = useImageLoad(photo.meta.thumb);
  const ready = load.state === "loaded";

  return (
    <div
      onMouseEnter={() => onHover(photo.meta.id)}
      onMouseLeave={() => onHover(null)}
      onClick={(e) => onSelect(photo.meta.id, e.shiftKey || e.metaKey || e.ctrlKey)}
      onDoubleClick={() => onOpenLightbox(photo.meta.id)}
      className="rd-photo-aspect"
      style={{
        position: "relative",
        borderRadius: 0,                     // contact sheet: cells touch
        overflow: "hidden",
        background: "var(--rd-stage-gutter)",
        cursor: "pointer",
        // Selected = 2px blue rail on the left. Hovered = hairline. Default = nothing.
        boxShadow: selected
          ? "inset 2px 0 0 0 var(--rd-accent-primary), inset -2px 0 0 0 var(--rd-accent-primary), inset 0 -2px 0 0 var(--rd-accent-primary), inset 0 2px 0 0 var(--rd-accent-primary)"
          : hovered
          ? "inset 0 0 0 1px var(--rd-hairline-accent)"
          : "inset 0 0 0 1px var(--rd-hairline)",
      }}
    >
      {ready ? (
        <img
          src={photo.meta.thumb}
          alt={photo.meta.filename}
          loading="lazy"
          decoding="async"
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            opacity: photo.rejected ? 0.32 : 1,
            filter: photo.rejected ? "grayscale(0.7)" : "none",
          }}
        />
      ) : (
        <div className="rd-skeleton" style={{ width: "100%", height: "100%" }} />
      )}

      {/* Reject X — only on hover. No "RAW" badge, no filename pill, no scale. */}
      {hovered && !photo.rejected && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            // The store handles toggle via keyboard; for click we route through
            // a synthetic "reject" call. Simpler: emit via a window event the
            // store listens for. For now, just toggle inline via select + rate.
            // Cleaner: emit a custom event.
            window.dispatchEvent(new CustomEvent("rd:reject-cell", { detail: { id: photo.meta.id } }));
          }}
          aria-label="Reject"
          style={{
            position: "absolute",
            top: "var(--rd-s-1)",
            right: "var(--rd-s-1)",
            width: 18,
            height: 18,
            borderRadius: 0,
            background: "rgba(0,0,0,0.7)",
            border: 0,
            color: "var(--rd-text-on-stage)",
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--rd-font-mono)",
            fontSize: 10,
            lineHeight: 1,
            fontWeight: 600,
          }}
        >
          ✕
        </button>
      )}

      {/* Rating row — bottom-left, only when hover OR rated. Minimal. */}
      {(hovered || photo.rating > 0) && (
        <div
          style={{
            position: "absolute",
            bottom: "var(--rd-s-1)",
            left: "var(--rd-s-1)",
            display: "flex",
            gap: 1,
            padding: "2px 4px",
            background: "rgba(0,0,0,0.55)",
            color: photo.rating > 0 ? "var(--rd-star-active)" : "rgba(255,255,255,0.35)",
            fontFamily: "var(--rd-font-mono)",
            fontSize: 9,
            letterSpacing: "0.05em",
            lineHeight: 1,
          }}
        >
          {photo.rating > 0 ? "★".repeat(photo.rating) : "·"}
        </div>
      )}

      {/* Reject mark — solid red square in corner, no overlay tint. */}
      {photo.rejected && (
        <span
          aria-label="rejected"
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 16,
            height: 16,
            background: "var(--rd-destructive)",
            color: "var(--rd-text-on-stage)",
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--rd-font-mono)",
            fontSize: 10,
            fontWeight: 700,
            lineHeight: 1,
          }}
        >
          ✕
        </span>
      )}
    </div>
  );
}