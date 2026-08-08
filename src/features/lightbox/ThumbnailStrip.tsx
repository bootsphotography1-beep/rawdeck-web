import { useEffect, useRef } from "react";
import type { Photo } from "../../lib/use-photo-store";

interface Props {
  photos: Photo[];
  currentId: string;
  onPick: (id: string) => void;
}

/**
 * Bottom thumbnail strip — sharp, dense, contact-sheet style.
 * No rounded corners, no glassmorphism, no fancy overlay tints.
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
      strip.scrollTo({ left: strip.scrollLeft + (elCenter - stripCenter), behavior: "smooth" });
    }
  }, [currentId]);

  return (
    <div
      ref={stripRef}
      style={{
        height: 64,
        background: "var(--rd-surface-base)",
        borderTop: "1px solid var(--rd-hairline-strong)",
        display: "flex",
        gap: 1,
        padding: "var(--rd-s-2) var(--rd-s-3)",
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
              width: 96,
              height: 48,
              padding: 0,
              border: 0,
              borderRadius: 0,
              overflow: "hidden",
              position: "relative",
              cursor: "pointer",
              // Active = thin blue rail; idle = hairline
              outline: isActive ? "1px solid var(--rd-accent-primary)" : "1px solid var(--rd-hairline)",
              outlineOffset: isActive ? 1 : 0,
              scrollSnapAlign: "center",
              background: "var(--rd-stage-gutter)",
            }}
          >
            <img
              src={p.meta.thumb}
              alt=""
              loading="lazy"
              draggable={false}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: isActive ? 1 : 0.7,
                filter: isActive ? "none" : "saturate(0.7)",
              }}
            />
            {p.rating > 0 && (
              <span
                style={{
                  position: "absolute",
                  bottom: 2,
                  left: 3,
                  fontFamily: "var(--rd-font-mono)",
                  fontSize: 8,
                  color: "var(--rd-star-active)",
                  textShadow: "0 1px 2px rgba(0,0,0,0.8)",
                  letterSpacing: "0.04em",
                }}
              >
                {"★".repeat(p.rating)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}