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

  // ⌘P toggles the Colorway Parser panel. Keeps the surface tidy — no floating button.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setShowParser((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Lightbox-jump event (clicking a thumbnail in the strip)
  useEffect(() => {
    const onJump = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string }>).detail;
      const visible = store.visible;
      const currentIdx = visible.findIndex((p) => p.meta.id === store.state.lightboxId);
      const targetIdx = visible.findIndex((p) => p.meta.id === detail.id);
      if (currentIdx === -1 || targetIdx === -1) return;
      const dir = targetIdx > currentIdx ? 1 : -1;
      let steps = Math.abs(targetIdx - currentIdx);
      while (steps-- > 0) store.lightboxStep(dir);
    };
    // Cell-reject event (clicking the X overlay on a cell)
    const onReject = (e: Event) => {
      const detail = (e as CustomEvent<{ id: string }>).detail;
      store.toggleReject([detail.id]);
    };
    window.addEventListener("rd:lightbox-jump", onJump);
    window.addEventListener("rd:reject-cell", onReject);
    return () => {
      window.removeEventListener("rd:lightbox-jump", onJump);
      window.removeEventListener("rd:reject-cell", onReject);
    };
  }, [store]);

  const lightboxPhoto = store.state.lightboxId
    ? store.visible.find((p) => p.meta.id === store.state.lightboxId)
    : null;

  const rejectedCount = store.state.photos.filter((p) => p.rejected).length;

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

        {/* Colorway Parser — accessible via ⌘P. No floating button. */}
        {showParser && (
          <ColorwayParserPanel
            candidates={store.visible}
            onClose={() => setShowParser(false)}
          />
        )}
      </div>

      <StatusBar
        visibleCount={store.visible.length}
        totalCount={store.state.photos.length}
        selectedCount={store.state.selectedIds.size}
        rejectedCount={rejectedCount}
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

function decodedCellCount(): number {
  if (typeof document === "undefined") return 0;
  return document.querySelectorAll('img[src*="/samples/thumbs/"]').length;
}