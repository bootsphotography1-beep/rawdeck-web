import { useEffect, useState } from "react";
import { usePhotoStore, setToastHandler, type Rating } from "../lib/use-photo-store";
import { Toolbar } from "../features/toolbar/Toolbar";
import { FilterBar } from "../features/toolbar/FilterBar";
import { StatusBar, useToast } from "../features/toolbar/StatusBar";
import { PhotoGrid } from "../features/grid/PhotoGrid";
import { DropZone } from "../features/grid/DropZone";
import { PhotoLightbox } from "../features/lightbox/PhotoLightbox";
import { ColorwayParserPanel } from "../features/colorway-parser/ColorwayParserPanel";

export function App() {
  const store = usePhotoStore();
  const { toast, setToast } = useToast();
  const [showParser, setShowParser] = useState(false);
  const [hasImported, setHasImported] = useState(false);

  // Wire the toast channel so the store's "trash" handler can surface messages
  useEffect(() => {
    setToastHandler(setToast);
    return () => setToastHandler(null);
  }, [setToast]);

  // Listen for the lightbox-jump custom event (clicking a thumbnail in the strip)
  useEffect(() => {
    const onJump = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string }>).detail;
      const visible = store.visible;
      const currentIdx = visible.findIndex((p) => p.meta.id === store.state.lightboxId);
      const targetIdx = visible.findIndex((p) => p.meta.id === detail.id);
      if (currentIdx === -1 || targetIdx === -1) return;
      // Reuse the store's stepping by computing direction
      const dir = targetIdx > currentIdx ? 1 : -1;
      let steps = Math.abs(targetIdx - currentIdx);
      while (steps-- > 0) store.lightboxStep(dir);
    };
    window.addEventListener("rd:lightbox-jump", onJump);
    return () => window.removeEventListener("rd:lightbox-jump", onJump);
  }, [store]);

  const lightboxPhoto = store.state.lightboxId
    ? store.visible.find((p) => p.meta.id === store.state.lightboxId)
    : null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100dvh",
        background: "var(--rd-surface-base)",
        color: "var(--rd-text-primary)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <Toolbar
        sort={store.state.sortMode}
        onSort={store.setSort}
        onImport={() => {
          setHasImported(true);
          setToast("Imported 25 photos from /DCIM/100CANON (demo)");
        }}
        selectedCount={store.state.selectedIds.size}
        totalCount={store.state.photos.length}
        onExport={() => {
          if (store.state.selectedIds.size === 0) {
            setToast("Select photos first to export");
            return;
          }
          setToast(`Would open ${store.state.selectedIds.size} photos in Pixelmator Pro`);
        }}
      />

      <FilterBar
        ratingFloor={store.state.ratingFloor}
        exactRating={store.state.exactRating}
        hideRejected={store.state.hideRejected}
        rejectsOnly={store.state.rejectsOnly}
        onSetRatingFloor={store.setRatingFloor}
        onSetExactRating={store.setExactRating}
        onToggleHideRejected={store.toggleHideRejected}
        onToggleRejectsOnly={store.toggleRejectsOnly}
      />

      <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex" }}>
        <PhotoGrid
          visible={store.visible}
          selectedIds={store.state.selectedIds}
          hoveredId={store.state.hoveredId}
          onHover={store.hover}
          onSelect={(id, additive) => store.select([id], additive)}
          onOpenLightbox={store.openLightbox}
        />

        {!hasImported && <DropZone onImport={() => setHasImported(true)} visible={true} />}

        {/* Colorway Parser side panel */}
        {showParser && (
          <ColorwayParserPanel
            candidates={store.visible}
            onClose={() => setShowParser(false)}
          />
        )}

        {/* Floating "Open Colorway Parser" button */}
        {!showParser && hasImported && (
          <button
            onClick={() => setShowParser(true)}
            style={{
              position: "absolute",
              right: "var(--rd-s-4)",
              top: "var(--rd-s-4)",
              zIndex: 4,
              padding: "6px 12px",
              borderRadius: "var(--rd-radius-md)",
              background: "var(--rd-surface-elevated)",
              border: "1px solid var(--rd-accent-primary)",
              color: "var(--rd-accent-primary)",
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.04em",
              cursor: "pointer",
              fontFamily: "var(--rd-font-mono)",
              textTransform: "uppercase",
            }}
          >
            Colorway Parser
          </button>
        )}
      </div>

      <StatusBar
        visibleCount={store.visible.length}
        totalCount={store.state.photos.length}
        selectedCount={store.state.selectedIds.size}
        toast={toast}
        decodedCount={decodedCellCount()}
      />

      {lightboxPhoto && (
        <PhotoLightbox
          photo={lightboxPhoto}
          visible={store.visible}
          onClose={store.closeLightbox}
          onStep={store.lightboxStep}
          onRate={(r: Rating) => store.rate([lightboxPhoto.meta.id], r)}
          onToggleReject={() => store.toggleReject([lightboxPhoto.meta.id])}
        />
      )}
    </div>
  );
}

// A small affordance: count of cells that have an attached <img> in DOM.
// The scheduler caps this at MAX_DOM (12) so the user can SEE the cap working.
function decodedCellCount(): number {
  // We can't introspect the scheduler's internal Map from here easily without
  // exporting it. Instead, count <img> tags inside the grid root.
  // (DOM-based count is honest about what's actually decoded and rendered.)
  if (typeof document === "undefined") return 0;
  return document.querySelectorAll('img[src*="/samples/thumbs/"]').length;
}