import { useEffect, useRef } from "react";
import type { Photo } from "../../lib/use-photo-store";

interface Props {
  photos: Photo[];
  currentId: string;
  onPick: (id: string) => void;
}

/**
 * Bottom thumbnail strip. Mirrors SwiftUI's HStack in LightboxView.
 * Auto-scrolls so the current photo stays in view; click a thumb to jump.
 */
export function ThumbnailStrip({ photos, currentId, onPick }: Props) {
  const stripRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (activeRef.current && stripRef.current) {
      const el = activeRef.current;
      const strip = stripRef.current;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const stripCenter = strip.scrollLeft + strip.clientWidth / 2;
      const delta = elCenter - stripCenter;
      strip.scrollTo({ left: strip.scrollLeft + delta, behavior: "smooth" });
    }
  }, [currentId]);

  return (
    <div
      ref={stripRef}
      style={{
        height: 84,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(24px)",
        borderTop: "1px solid var(--rd-hairline-strong)",
        display: "flex",
        gap: "var(--rd-s-2)",
        padding: "var(--rd-s-2) var(--rd-s-4)",
        overflowX: "auto",
        scrollSnapType: "x proximity",
        scrollbarWidth: "thin",
      }}
    >
      {photos.map((p) => {
        const isActive = p.meta.id === currentId;
        return (
          <button
            key={p.meta.id}
            ref={isActive ? activeRef : undefined}
            onClick={() => onPick(p.meta.id)}
            aria-current={isActive}
            style={{
              flex: "0 0 auto",
              width: 112,
              height: 68,
              padding: 0,
              border: 0,
              borderRadius: "var(--rd-radius-md)",
              overflow: "hidden",
              position: "relative",
              cursor: "pointer",
              outline: isActive ? "2px solid var(--rd-accent-primary)" : "1px solid transparent",
              outlineOffset: 1,
              scrollSnapAlign: "center",
              background: "var(--rd-stage-gutter)",
            }}
          >
            <img
              src={p.meta.thumb}
              alt=""
              loading="lazy"
              draggable={false}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            {p.rating > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: 3,
                  left: 3,
                  fontSize: 9,
                  color: "var(--rd-star-active)",
                  textShadow: "0 1px 2px rgba(0,0,0,0.8)",
                  fontFamily: "var(--rd-font-mono)",
                }}
              >
                {"★".repeat(p.rating)}
              </span>
            )}
            {p.rejected && (
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "rgba(242,102,102,0.25)",
                  pointerEvents: "none",
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}