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
 * Image-loading strategy (the part the brief calls out):
 *   - The scheduler decides WHEN to actually attach an <img> src. We just
 *     observe the URL here, which increments the LRU touch and enqueues
 *     a decode if idle.
 *   - If state is "idle"/"queued"/"loading" we render a skeleton — no DOM
 *     <img> with src yet.
 *   - If state is "loaded" we render the <img>. The scheduler may later
 *     set src="" to evict; we then fall back to skeleton.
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
        borderRadius: "var(--rd-radius-md)",
        overflow: "hidden",
        background: "var(--rd-stage-gutter)",
        cursor: "pointer",
        outline: selected
          ? "2px solid var(--rd-accent-primary)"
          : hovered
          ? "1px solid var(--rd-hairline-accent)"
          : "1px solid var(--rd-hairline)",
        outlineOffset: selected ? 1 : 0,
        transform: hovered ? "translateY(-1px)" : "none",
        transition:
          "outline-color var(--rd-duration-fast) var(--rd-ease), transform var(--rd-duration-fast) var(--rd-ease)",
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
            opacity: photo.rejected ? 0.4 : 1,
            filter: photo.rejected ? "grayscale(0.6)" : "none",
          }}
        />
      ) : (
        <div className="rd-skeleton" style={{ width: "100%", height: "100%" }} />
      )}

      {/* Reject overlay */}
      {photo.rejected && (
        <span
          aria-label="rejected"
          style={{
            position: "absolute",
            top: "var(--rd-s-2)",
            right: "var(--rd-s-2)",
            width: 22,
            height: 22,
            borderRadius: "var(--rd-radius-pill)",
            background: "var(--rd-destructive)",
            color: "var(--rd-text-on-stage)",
            display: "grid",
            placeItems: "center",
            fontFamily: "var(--rd-font-mono)",
            fontWeight: 700,
            fontSize: 12,
            lineHeight: 1,
          }}
        >
          ✕
        </span>
      )}

      {/* Star rating row (bottom-left) */}
      {photo.rating > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: "var(--rd-s-2)",
            left: "var(--rd-s-2)",
            display: "flex",
            gap: 1,
            padding: "3px 6px",
            borderRadius: "var(--rd-radius-pill)",
            background: "rgba(0,0,0,0.55)",
            backdropFilter: "blur(8px)",
          }}
        >
          {[1, 2, 3, 4, 5].map((n) => (
            <span
              key={n}
              style={{
                fontSize: 10,
                lineHeight: 1,
                color: n <= photo.rating ? "var(--rd-star-active)" : "rgba(255,255,255,0.25)",
              }}
            >
              ★
            </span>
          ))}
        </div>
      )}

      {/* Filename — bottom-right, mono, fades in on hover */}
      <span
        style={{
          position: "absolute",
          bottom: "var(--rd-s-2)",
          right: "var(--rd-s-2)",
          padding: "3px 6px",
          borderRadius: "var(--rd-radius-sm)",
          background: "rgba(0,0,0,0.55)",
          backdropFilter: "blur(8px)",
          color: "var(--rd-text-on-stage)",
          fontFamily: "var(--rd-font-mono)",
          fontSize: 9.5,
          letterSpacing: "0.02em",
          opacity: hovered ? 1 : 0,
          transition: "opacity var(--rd-duration-fast) var(--rd-ease)",
        }}
      >
        {photo.meta.filename}
      </span>

      {/* Format badge (top-left) — RAW vs JPEG, only show on hover */}
      <span
        style={{
          position: "absolute",
          top: "var(--rd-s-2)",
          left: "var(--rd-s-2)",
          padding: "2px 5px",
          borderRadius: "var(--rd-radius-sm)",
          background: photo.meta.format === "RAW" ? "var(--rd-accent-primary-dim)" : "rgba(0,0,0,0.55)",
          color: photo.meta.format === "RAW" ? "var(--rd-accent-primary)" : "var(--rd-text-on-stage)",
          fontFamily: "var(--rd-font-mono)",
          fontSize: 9,
          fontWeight: 600,
          letterSpacing: "0.06em",
          opacity: hovered || photo.meta.format === "RAW" ? 1 : 0,
          transition: "opacity var(--rd-duration-fast) var(--rd-ease)",
          border:
            photo.meta.format === "RAW"
              ? "1px solid var(--rd-accent-primary)"
              : "1px solid rgba(255,255,255,0.18)",
        }}
      >
        {photo.meta.format}
      </span>
    </div>
  );
}