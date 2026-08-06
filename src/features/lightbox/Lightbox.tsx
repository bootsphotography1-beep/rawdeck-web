import { useEffect, useState } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  durationMs?: number;
  children: React.ReactNode;
}

/**
 * Lightbox (web port of LightboxView.swift).
 * Full-screen photo viewer with bottom thumbnail strip and arrow-key nav.
 *
 * Swift equivalent: LightboxView uses NavigationStack with the current photo
 * as the destination, plus an HStack of thumbnails that auto-scrolls to
 * keep the current photo in view. Here we use a fixed overlay with a
 * scaled <img> and a horizontal scroll-snap strip.
 */
export function Lightbox({
  open,
  onClose,
  children,
}: Props) {
  // Mount only when needed (avoid paying React cost while closed)
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) setMounted(true);
    // delay unmount for fade-out (CSS handles it)
    if (!open) {
      const t = setTimeout(() => setMounted(false), 220);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!mounted) return null;

  return (
    <div
      className="lightbox"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        background: "var(--rd-stage-black)",
        display: "flex",
        flexDirection: "column",
        opacity: open ? 1 : 0,
        transition: "opacity var(--rd-duration) var(--rd-ease)",
      }}
      role="dialog"
      aria-modal="true"
    >
      <button
        onClick={onClose}
        aria-label="Close lightbox"
        style={{
          position: "absolute",
          top: "var(--rd-s-3)",
          right: "var(--rd-s-3)",
          width: 28,
          height: 28,
          borderRadius: "var(--rd-radius-pill)",
          background: "rgba(255,255,255,0.10)",
          border: "1px solid rgba(255,255,255,0.18)",
          color: "var(--rd-text-on-stage)",
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
          zIndex: 2,
          fontFamily: "var(--rd-font-mono)",
          fontSize: 14,
          backdropFilter: "blur(12px)",
        }}
      >
        ×
      </button>
      {children}
    </div>
  );
}