/**
 * PhotoStore (web port) — mirrors the Swift @MainActor PhotoStore.
 *
 * Differences from the Swift version, called out so the port-back is obvious:
 *  - State is React useState/useReducer instead of @Published (the Swift one
 *    uses @ObservableObject with @Published var photos: [Photo]).
 *  - Thumbnails are loaded by URL (browser image elements), not by
 *    CGImageSourceCreateThumbnailAtIndex.
 *  - LRU eviction is enforced on the visible-cells set (browser memory
 *    pressure is handled by the engine; we only count what we render).
 *  - Trash and "Open in Pixelmator" are stubbed (no NSWorkspace in browser).
 *
 * What is identical to the Swift version (kept on purpose):
 *  - Photo model: id, filename, format, camera, rating, rejected, sortMode,
 *    ratingFilter, hideRejected, visiblePhotos (filter-then-sort).
 *  - Keyboard shortcuts: 1-5 rate, 0 clear, X reject, Delete trash, Esc
 *    close lightbox / clear selection, ←/→ step through lightbox.
 *  - Selection model: Set<UUID> of selected ids; ratings apply to the
 *    lightbox target if open, else the selection.
 */
import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { DEMO_MANIFEST, type PhotoMeta } from "./photo-types";

export type Rating = 0 | 1 | 2 | 3 | 4 | 5;
export type SortMode = "filename" | "ratingDesc" | "ratingAsc";

export interface Photo {
  meta: PhotoMeta;
  rating: Rating;
  rejected: boolean;
}

type State = {
  photos: Photo[];
  selectedIds: Set<string>;
  hoveredId: string | null;
  lightboxId: string | null;
  sortMode: SortMode;
  ratingFloor: number;    // 0=any, 1=★1+, …, 5=★5 only
  exactRating: number;    // 0=off, otherwise show only that exact rating
  hideRejected: boolean;
  rejectsOnly: boolean;
};

type Action =
  | { type: "rate"; ids: string[]; rating: Rating }
  | { type: "toggleReject"; ids: string[] }
  | { type: "select"; ids: string[]; additive?: boolean }
  | { type: "clearSelection" }
  | { type: "hover"; id: string | null }
  | { type: "openLightbox"; id: string }
  | { type: "closeLightbox" }
  | { type: "lightboxStep"; dir: 1 | -1 }
  | { type: "setSort"; sort: SortMode }
  | { type: "setRatingFloor"; floor: number }
  | { type: "setExactRating"; exact: number }
  | { type: "toggleHideRejected" }
  | { type: "toggleRejectsOnly" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "rate": {
      const map = new Map(state.photos.map((p) => [p.meta.id, p]));
      action.ids.forEach((id) => {
        const p = map.get(id);
        if (p) map.set(id, { ...p, rating: action.rating });
      });
      return { ...state, photos: Array.from(map.values()) };
    }
    case "toggleReject": {
      const map = new Map(state.photos.map((p) => [p.meta.id, p]));
      action.ids.forEach((id) => {
        const p = map.get(id);
        if (p) map.set(id, { ...p, rejected: !p.rejected });
      });
      return { ...state, photos: Array.from(map.values()) };
    }
    case "select": {
      if (action.additive) {
        const next = new Set(state.selectedIds);
        action.ids.forEach((id) => (next.has(id) ? next.delete(id) : next.add(id)));
        return { ...state, selectedIds: next };
      }
      return { ...state, selectedIds: new Set(action.ids) };
    }
    case "clearSelection":
      return { ...state, selectedIds: new Set() };
    case "hover":
      return { ...state, hoveredId: action.id };
    case "openLightbox":
      return { ...state, lightboxId: action.id };
    case "closeLightbox":
      return { ...state, lightboxId: null };
    case "lightboxStep": {
      const visible = visiblePhotos(state);
      const idx = visible.findIndex((p) => p.meta.id === state.lightboxId);
      if (idx === -1) return state;
      const nextIdx = idx + action.dir;
      if (nextIdx < 0 || nextIdx >= visible.length) return state;
      return { ...state, lightboxId: visible[nextIdx].meta.id };
    }
    case "setSort":
      return { ...state, sortMode: action.sort };
    case "setRatingFloor":
      return { ...state, ratingFloor: action.floor, exactRating: 0, rejectsOnly: false };
    case "setExactRating":
      return { ...state, exactRating: action.exact, ratingFloor: 0, rejectsOnly: false };
    case "toggleHideRejected":
      return { ...state, hideRejected: !state.hideRejected, rejectsOnly: false };
    case "toggleRejectsOnly":
      return { ...state, rejectsOnly: !state.rejectsOnly, hideRejected: false, ratingFloor: 0, exactRating: 0 };
    default:
      return state;
  }
}

export function visiblePhotos(state: State): Photo[] {
  let visible = state.photos;
  if (state.rejectsOnly) {
    visible = visible.filter((p) => p.rejected);
  } else {
    if (state.hideRejected) visible = visible.filter((p) => !p.rejected);
    if (state.exactRating > 0) {
      visible = visible.filter((p) => p.rating === state.exactRating);
    } else if (state.ratingFloor > 0) {
      visible = visible.filter((p) => p.rating >= state.ratingFloor);
    }
  }
  switch (state.sortMode) {
    case "filename":
      return [...visible].sort((a, b) => a.meta.filename.localeCompare(b.meta.filename, undefined, { numeric: true }));
    case "ratingDesc":
      return [...visible].sort((a, b) => b.rating - a.rating || a.meta.filename.localeCompare(b.meta.filename, undefined, { numeric: true }));
    case "ratingAsc":
      return [...visible].sort((a, b) => a.rating - b.rating || a.meta.filename.localeCompare(b.meta.filename, undefined, { numeric: true }));
  }
}

const initial: State = {
  photos: DEMO_MANIFEST.map((m) => ({ meta: m, rating: 0, rejected: false })),
  selectedIds: new Set(),
  hoveredId: null,
  lightboxId: null,
  sortMode: "filename",
  ratingFloor: 0,
  exactRating: 0,
  hideRejected: false,
  rejectsOnly: false,
};

export function usePhotoStore() {
  const [state, dispatch] = useReducer(reducer, initial);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Compute visible set ONCE per filter change; components reach for it.
  const visible = useMemo(() => visiblePhotos(state), [state]);

  // ----- Keyboard shortcut layer (mirrors ContentView.swift) -----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Don't intercept while typing in inputs
      const tgt = e.target as HTMLElement | null;
      if (tgt && (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA" || tgt.isContentEditable)) return;

      const s = stateRef.current;
      const targets = s.lightboxId
        ? [s.lightboxId]
        : s.selectedIds.size > 0
        ? Array.from(s.selectedIds)
        : [];

      // Number keys: rate
      if (["1", "2", "3", "4", "5"].includes(e.key)) {
        if (targets.length === 0) return;
        e.preventDefault();
        const r = Number(e.key) as Rating;
        dispatch({ type: "rate", ids: targets, rating: r });
        return;
      }
      if (e.key === "0") {
        if (targets.length === 0) return;
        e.preventDefault();
        dispatch({ type: "rate", ids: targets, rating: 0 });
        return;
      }
      // X: reject toggle
      if (e.key.toLowerCase() === "x" && !e.metaKey && !e.ctrlKey) {
        if (targets.length === 0) return;
        e.preventDefault();
        dispatch({ type: "toggleReject", ids: targets });
        return;
      }
      // Lightbox open/close: space (when hovering a cell)
      if (e.key === " ") {
        if (s.lightboxId) {
          e.preventDefault();
          dispatch({ type: "closeLightbox" });
        } else if (s.hoveredId) {
          e.preventDefault();
          dispatch({ type: "openLightbox", id: s.hoveredId });
        }
        return;
      }
      // Arrow nav
      if (e.key === "ArrowRight" && s.lightboxId) {
        e.preventDefault();
        dispatch({ type: "lightboxStep", dir: 1 });
        return;
      }
      if (e.key === "ArrowLeft" && s.lightboxId) {
        e.preventDefault();
        dispatch({ type: "lightboxStep", dir: -1 });
        return;
      }
      // Esc: close lightbox, else clear selection
      if (e.key === "Escape") {
        if (s.lightboxId) {
          e.preventDefault();
          dispatch({ type: "closeLightbox" });
        } else if (s.selectedIds.size > 0) {
          e.preventDefault();
          dispatch({ type: "clearSelection" });
        }
        return;
      }
      // Cmd-A: select all visible
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
        e.preventDefault();
        dispatch({ type: "select", ids: visible.map((p) => p.meta.id) });
        return;
      }
      // Delete: trash (stub — show toast only)
      if (e.key === "Delete") {
        const n = targets.length || visible.filter((p) => p.rejected).length;
        if (n === 0) return;
        e.preventDefault();
        // In the real app this calls FileManager.trashItem. Browser has no
        // equivalent — we surface a toast and that's the design-demo limit.
        toast(`Would trash ${n} photo${n > 1 ? "s" : ""} (browser demo: no file system access)`);
        return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible]);

  // ----- Public API -----
  const api = {
    state,
    visible,
    rate: useCallback((ids: string[], rating: Rating) => dispatch({ type: "rate", ids, rating }), []),
    toggleReject: useCallback((ids: string[]) => dispatch({ type: "toggleReject", ids }), []),
    select: useCallback((ids: string[], additive = false) => dispatch({ type: "select", ids, additive }), []),
    clearSelection: useCallback(() => dispatch({ type: "clearSelection" }), []),
    hover: useCallback((id: string | null) => dispatch({ type: "hover", id }), []),
    openLightbox: useCallback((id: string) => dispatch({ type: "openLightbox", id }), []),
    closeLightbox: useCallback(() => dispatch({ type: "closeLightbox" }), []),
    lightboxStep: useCallback((dir: 1 | -1) => dispatch({ type: "lightboxStep", dir }), []),
    setSort: useCallback((sort: SortMode) => dispatch({ type: "setSort", sort }), []),
    setRatingFloor: useCallback((floor: number) => dispatch({ type: "setRatingFloor", floor }), []),
    setExactRating: useCallback((exact: number) => dispatch({ type: "setExactRating", exact }), []),
    toggleHideRejected: useCallback(() => dispatch({ type: "toggleHideRejected" }), []),
    toggleRejectsOnly: useCallback(() => dispatch({ type: "toggleRejectsOnly" }), []),
  };

  return api;
}

// Minimal toast (no library; just a status bar message)
type ToastFn = (msg: string) => void;
let _toast: ToastFn | null = null;
export function setToastHandler(fn: ToastFn | null) { _toast = fn; }
function toast(msg: string) { if (_toast) _toast(msg); }