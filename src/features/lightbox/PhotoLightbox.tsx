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

        {/* Meta strip — top-left, single line, mono */}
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
            fontSize: 10,
            letterSpacing: "0.04em",
            background: "rgba(0,0,0,0.55)",
            padding: "3px 8px",
          }}
        >
          <span style={{ color: "var(--rd-text-on-stage)", fontWeight: 600 }}>
            {photo.meta.filename}
          </span>
          <span style={{ color: "var(--rd-text-on-stage-dim)" }}>·</span>
          <span>{photo.meta.camera}</span>
          <span style={{ color: "var(--rd-text-on-stage-dim)" }}>·</span>
          <span>{photo.meta.iso ? `ISO ${photo.meta.iso}` : ""}</span>
          <span>{photo.meta.aperture}</span>
          <span>{photo.meta.shutter}</span>
          <span style={{ color: "var(--rd-text-on-stage-dim)" }}>·</span>
          <span>{photo.meta.width}×{photo.meta.height}</span>
        </div>

        {/* Rating + reject HUD — bottom-left of stage. Text buttons, no glassmorphism. */}
        <div
          style={{
            position: "absolute",
            bottom: "calc(var(--rd-s-12) + var(--rd-s-3))",
            left: "var(--rd-s-4)",
            display: "flex",
            gap: "var(--rd-s-3)",
            alignItems: "center",
            background: "rgba(0,0,0,0.55)",
            padding: "4px 8px",
          }}
        >
          <RatingStars rating={photo.rating} onRate={onRate} />
          <span style={{ color: "var(--rd-text-on-stage-dim)", fontFamily: "var(--rd-font-mono)", fontSize: 9 }}>·</span>
          <button
            onClick={onToggleReject}
            style={{
              background: photo.rejected ? "var(--rd-destructive)" : "transparent",
              border: 0,
              color: photo.rejected ? "var(--rd-text-on-stage)" : "var(--rd-text-on-stage-dim)",
              cursor: "pointer",
              fontFamily: "var(--rd-font-mono)",
              fontSize: 10,
              fontWeight: 600,
              padding: "2px 6px",
              letterSpacing: "0.04em",
            }}
            aria-label="Toggle reject"
            title="Toggle reject (X)"
          >
            REJECT {photo.rejected ? "✓" : ""}
          </button>
        </div>

        {/* Arrow nav — bare text characters, no pill buttons */}
        <button onClick={() => onStep(-1)} aria-label="Previous photo" style={navBtnStyle("left")}>
          ‹
        </button>
        <button onClick={() => onStep(1)} aria-label="Next photo" style={navBtnStyle("right")}>
          ›
        </button>
      </div>

      <ThumbnailStrip photos={visible} currentId={photo.meta.id} onPick={(id) => {
        const ev = new CustomEvent("rd:lightbox-jump", { detail: { id } });
        window.dispatchEvent(ev);
      }} />
    </Lightbox>
  );
}

function navBtnStyle(side: "left" | "right"): React.CSSProperties {
  return {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    [side]: "var(--rd-s-3)",
    width: 28,
    height: 28,
    borderRadius: 0,
    background: "transparent",
    border: 0,
    color: "var(--rd-text-on-stage-dim)",
    cursor: "pointer",
    fontSize: 24,
    fontFamily: "var(--rd-font-mono)",
    lineHeight: 1,
    display: "grid",
    placeItems: "center",
  } as React.CSSProperties;
}

function RatingStars({
  rating,
  onRate,
}: {
  rating: number;
  onRate: (r: 0 | 1 | 2 | 3 | 4 | 5) => void;
}) {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onRate(rating === n ? 0 : (n as 1 | 2 | 3 | 4 | 5))}
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          style={{
            background: "transparent",
            border: 0,
            cursor: "pointer",
            color: n <= rating ? "var(--rd-star-active)" : "rgba(255,255,255,0.30)",
            fontFamily: "var(--rd-font-mono)",
            fontSize: 11,
            fontWeight: 600,
            padding: "2px 4px",
            letterSpacing: "0.06em",
          }}
        >
          {n}
        </button>
      ))}
    </div>
  );
}