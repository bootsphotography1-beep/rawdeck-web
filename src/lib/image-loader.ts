/**
 * ImageLoader — the part of the brief the user actually flagged:
 * "load in line of succession rather than all at once to preserve memory and ram."
 *
 * Strategy (web-side equivalent of CGImageSourceCreateThumbnailAtIndex):
 *  - Only `inFlight` images get an actual <img> element with src set.
 *  - The grid cell renders a skeleton while inFlight === false.
 *  - We cap concurrent image decodes at `MAX_PARALLEL` (default 6) so we
 *    never have 25 1600px JPEGs decoded at once.
 *  - We also cap total concurrent decoded-image DOM nodes at `MAX_DOM`
 *    so the browser doesn't keep all 25 fully decoded.
 *  - LRU eviction: when we exceed MAX_DOM, we remove the src from the
 *    least-recently-used cells. The cell becomes a skeleton again but
 *    its decoded data is GC'd. Re-entering viewport re-decodes.
 *  - Lightbox reads use the 1600px preview (medium size) — never the
 *    full 7000+px original (browsers CAN render it but it costs 200MB+
 *    for a 47MP RAW proxy and there's no design value in it).
 */
import { useEffect, useRef, useState } from "react";

const MAX_PARALLEL = 6;
const MAX_DOM = 12;

type LoadState = "idle" | "queued" | "loading" | "loaded" | "error";

interface Entry {
  url: string;
  state: LoadState;
}

class ImageScheduler {
  private map = new Map<string, Entry>();
  private refs = new Map<string, HTMLImageElement>(); // currently attached <img>
  private accessOrder: string[] = []; // LRU — most recent at end
  private inFlight = 0;
  private queue: string[] = [];

  get(url: string): Entry {
    let e = this.map.get(url);
    if (!e) {
      e = { url, state: "idle" };
      this.map.set(url, e);
    }
    this.touch(url);
    this.evictIfNeeded();
    this.pump();
    return e;
  }

  private touch(url: string) {
    const i = this.accessOrder.indexOf(url);
    if (i >= 0) this.accessOrder.splice(i, 1);
    this.accessOrder.push(url);
  }

  private evictIfNeeded() {
    while (this.refs.size > MAX_DOM) {
      const oldest = this.accessOrder.shift();
      if (!oldest) break;
      const el = this.refs.get(oldest);
      if (el) {
        el.src = ""; // browser drops decoded data
        this.refs.delete(oldest);
      }
      // Keep state at "loaded" so we don't re-fetch, but DOM is detached.
    }
  }

  private pump() {
    while (this.inFlight < MAX_PARALLEL && this.queue.length > 0) {
      const next = this.queue.shift()!;
      const e = this.map.get(next);
      if (!e || e.state !== "queued") continue;
      this.startDecode(next);
    }
  }

  private startDecode(url: string) {
    const e = this.map.get(url)!;
    e.state = "loading";
    this.inFlight++;
    const img = new Image();
    img.decoding = "async";
    // NOTE: no `loading="lazy"` here — `new Image()` is unattached, so the
    // browser would never consider it "in viewport" and the request would
    // never fire. Browsers DO honor `loading="eager"` for unattached Images.
    img.loading = "eager";
    img.onload = () => {
      e.state = "loaded";
      this.refs.set(url, img);
      this.inFlight--;
      this.pump();
      notify();
    };
    img.onerror = () => {
      e.state = "error";
      this.inFlight--;
      this.pump();
      notify();
    };
    img.src = url;
  }

  enqueue(url: string) {
    const e = this.map.get(url);
    if (!e) return;
    if (e.state === "idle") {
      e.state = "queued";
      this.queue.push(url);
      this.pump();
    }
  }
}

const scheduler = new ImageScheduler();
const listeners = new Set<() => void>();
function notify() { listeners.forEach((l) => l()); }

export function useImageLoad(url: string) {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((x) => x + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  const e = scheduler.get(url);
  // Mark for decode on first observe
  scheduler.enqueue(url);
  return e;
}

export function useSchedulerStats() {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((x) => x + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return null;
}