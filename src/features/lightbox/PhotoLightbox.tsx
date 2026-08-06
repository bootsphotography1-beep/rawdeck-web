import type { Photo } from "../../lib/use-photo-store";
import { Lightbox } from "./Lightbox";
import { ThumbnailStrip } from "./ThumbnailStrip";

interface Props {
  photo: Photo;
  visible: Photo[];
  onClose: () => void;
  onStep: (dir: 1 | -1) => void;
  onRate: (rating: 0 | 1 | 2 | 3 | 4 | 5) => void;
  onToggleReject: () => void;
}

export function PhotoLightbox({ photo, visible, onClose, onStep, onRate, onToggleReject }: Props) {
  return (
    <Lightbox open={true} onClose={onClose}>
      {/* Stage — the photo itself */}
      <div
        style={{
          flex: 1,
          display: "grid",
          placeItems: "center",
          minHeight: 0,
          position: "relative",
        }}
      >
        <img
          src={photo.meta.preview}
          alt={photo.meta.filename}
          draggable={false}
          style={{
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            userSelect: "none",
          }}
        />

        {/* Meta strip — top-left */}
        <div
          style={{
            position: "absolute",
            top: "var(--rd-s-3)",
            left: "var(--rd-s-4)",
            display: "flex",
            gap: "var(--rd-s-3)",
            alignItems: "center",
            color: "var(--rd-text-on-stage-dim)",
            fontFamily: "var(--rd-font-mono)",
            fontSize: 11,
            letterSpacing: "0.04em",
          }}
        >
          <span style={{ color: "var(--rd-text-on-stage)", fontWeight: 600 }}>
            {photo.meta.filename}
          </span>
          <span>{photo.meta.camera}</span>
          <span>{photo.meta.iso ? `ISO ${photo.meta.iso}` : ""}</span>
          <span>{photo.meta.aperture}</span>
          <span>{photo.meta.shutter}</span>
          <span>{photo.meta.width}×{photo.meta.height}</span>
        </div>

        {/* Rating + reject HUD — bottom-left of stage */}
        <div
          style={{
            position: "absolute",
            bottom: "calc(var(--rd-s-12) + var(--rd-s-4))",
            left: "var(--rd-s-4)",
            display: "flex",
            gap: "var(--rd-s-2)",
            alignItems: "center",
          }}
        >
          <RatingStars rating={photo.rating} onRate={onRate} lightbox />
          <button
            onClick={onToggleReject}
            style={{
              width: 28,
              height: 28,
              borderRadius: "var(--rd-radius-md)",
              background: photo.rejected ? "var(--rd-destructive)" : "rgba(255,255,255,0.10)",
              border: photo.rejected
                ? "1px solid var(--rd-destructive)"
                : "1px solid rgba(255,255,255,0.18)",
              color: "var(--rd-text-on-stage)",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 13,
              fontFamily: "var(--rd-font-mono)",
              display: "grid",
              placeItems: "center",
              backdropFilter: "blur(12px)",
            }}
            aria-label="Toggle reject"
            title="Toggle reject (X)"
          >
            ✕
          </button>
        </div>

        {/* Arrow nav buttons — left/right edges */}
        <button
          onClick={() => onStep(-1)}
          aria-label="Previous photo"
          style={navBtnStyle("left")}
        >
          ‹
        </button>
        <button
          onClick={() => onStep(1)}
          aria-label="Next photo"
          style={navBtnStyle("right")}
        >
          ›
        </button>
      </div>

      <ThumbnailStrip photos={visible} currentId={photo.meta.id} onPick={(id) => {
        const target = visible.find((p) => p.meta.id === id);
        if (target) {
          // Use the existing store step API by dispatching via window event
          // (cleaner than re-routing the api into this leaf component).
          const ev = new CustomEvent("rd:lightbox-jump", { detail: { id } });
          window.dispatchEvent(ev);
        }
      }} />
    </Lightbox>
  );
}

function navBtnStyle(side: "left" | "right"): React.CSSProperties {
  return {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    [side]: "var(--rd-s-4)",
    width: 40,
    height: 64,
    borderRadius: "var(--rd-radius-md)",
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.18)",
    color: "var(--rd-text-on-stage)",
    cursor: "pointer",
    fontSize: 28,
    fontFamily: "var(--rd-font-mono)",
    lineHeight: 1,
    display: "grid",
    placeItems: "center",
    backdropFilter: "blur(12px)",
  } as React.CSSProperties;
}

function RatingStars({
  rating,
  onRate,
  lightbox,
}: {
  rating: number;
  onRate: (r: 0 | 1 | 2 | 3 | 4 | 5) => void;
  lightbox?: boolean;
}) {
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onRate(rating === n ? 0 : (n as 1 | 2 | 3 | 4 | 5))}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          style={{
            width: 22,
            height: 22,
            background: "transparent",
            border: 0,
            cursor: "pointer",
            color: n <= rating ? "var(--rd-star-active)" : lightbox ? "rgba(255,255,255,0.30)" : "var(--rd-star-inactive)",
            display: "grid",
            placeItems: "center",
            fontSize: 14,
            lineHeight: 1,
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}