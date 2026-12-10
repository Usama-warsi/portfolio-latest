/*
 * Frame files and the in-memory frame store.
 *
 * Frames were upscaled 4x with Real-ESRGAN and exported twice: /frames/4k (3840px wide) for large
 * screens and /frames/hd (1920px) for phones and small screens, both served from the CDN (lib/cdn.ts).
 * Only the opening hero frames are downloaded behind the loader; the rest keep
 * downloading in the background after the page is shown (a frame that is needed but not here yet
 * jumps the queue). Frames are kept as compressed blobs; only the ones around the playhead are
 * decoded into ImageBitmaps, because keeping ~1700 decoded 4K frames in memory isn't possible.
 */

import { cdn, CDN_URL } from "./cdn";

export type FrameSet = "4k" | "hd";

// Shared frame index space: 1-480 are the hero frames (desk video), then the flow video.
export const HERO_FRAMES = 480;
const FLOW_FIRST = 1068; // flow video frame stored at index HERO_FRAMES + 1
const FLOW_LAST = 2390;
const FLOW_FROM = 1074; // first flow frame we use

/** Flow video frame number -> index. */
export const g = (v: number) => HERO_FRAMES + 1 + (v - FLOW_FIRST);
const videoOf = (n: number) => n - HERO_FRAMES - 1 + FLOW_FIRST;
export const TOTAL = g(FLOW_LAST);

export function exists(n: number) {
  if (n < 1 || n > TOTAL) return false;
  if (n <= HERO_FRAMES) return true;
  const v = videoOf(n);
  return v >= FLOW_FROM;
}

const pad = (n: number) => String(n).padStart(4, "0");
const frameSrc = (set: FrameSet, n: number) => {
  const path = n <= HERO_FRAMES ? `/frames/${set}/h_${pad(n)}.webp` : `/frames/${set}/f_${pad(videoOf(n))}.webp`;
  // Bypass CDN entries cached before the frames consistently returned CORS headers.
  return cdn(CDN_URL ? `${path}?v=20261209` : path);
};

/** 4K for large, sharp screens; 1080p for phones/tablets and small windows. */
export function pickSet(): FrameSet {
  const touch = window.matchMedia("(pointer: coarse)").matches;
  if (touch && Math.min(screen.width, screen.height) < 900) return "hd";
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const drawnWidth = Math.max(window.innerWidth, (window.innerHeight * 16) / 9) * dpr;
  return drawnWidth > 2100 ? "4k" : "hd";
}

export function createFrameStore(set: FrameSet) {
  const blobs: (Blob | undefined)[] = new Array(TOTAL + 1);
  const bitmaps = new Map<number, ImageBitmap>();
  const decoding = new Set<number>();
  let wish: number[] = [];
  let generation = 0;
  const MAX_DECODES = 4;

  let queue: number[] = [];
  let started = false;

  /**
   * Download every frame, in order: `first` (in its own order), then the rest from frame 1 up.
   * Resolves once every frame up to and including `blockUntil` is here (progress is reported
   * for those); the rest carry on downloading in the background.
   */
  function load(first: number[], blockUntil: number, onProgress: (f: number) => void, isCancelled: () => boolean) {
    const firstSet = new Set(first.filter(exists));
    const rest: number[] = [];
    for (let n = 1; n <= TOTAL; n++) if (exists(n) && !firstSet.has(n)) rest.push(n);
    queue = [...firstSet, ...rest];
    const blocking = new Set(queue.filter((n) => n <= blockUntil));
    const total = blocking.size;
    let done = 0;

    return new Promise<void>((resolve) => {
      const finish = (n: number) => {
        if (!blocking.delete(n)) return;
        onProgress(++done / total);
        if (!blocking.size) resolve();
      };
      if (!total) resolve();
      const worker = async () => {
        while (queue.length && !isCancelled()) {
          const n = queue.shift()!;
          for (let attempt = 0; attempt < 3 && !blobs[n]; attempt++) {
            try {
              const res = await fetch(frameSrc(set, n));
              if (res.ok) blobs[n] = await res.blob();
            } catch {
              /* retry */
            }
          }
          finish(n); // even after 3 failed tries, so the loader can't hang on one missing frame
          if (blobs[n]) pump(); // it may be one the playhead is waiting for
        }
      };
      started = true;
      for (let i = 0; i < 10; i++) worker();
    });
  }

  /** Move frames that are needed now but not downloaded yet to the front of the queue. */
  function hurry(list: number[]) {
    if (!started || !queue.length) return;
    const urgent = list.filter((n) => !blobs[n] && queue.includes(n));
    if (!urgent.length) return;
    const set = new Set(urgent);
    queue = [...urgent, ...queue.filter((n) => !set.has(n))];
  }

  function pump() {
    while (decoding.size < MAX_DECODES && wish.length) {
      const n = wish.shift()!;
      if (bitmaps.has(n) || decoding.has(n) || !blobs[n]) continue; // not downloaded: asked again next tick
      decoding.add(n);
      const gen = generation;
      // native size: decoding without resizing is several times faster; the canvas scales on draw
      createImageBitmap(blobs[n]!)
        .then((b) => {
          if (gen === generation) bitmaps.set(n, b);
          else b.close();
        })
        .catch(() => {})
        .finally(() => {
          decoding.delete(n);
          pump();
        });
    }
  }

  /** Decode these frames (in priority order) and drop every other decoded frame. */
  function keepOnly(list: number[]) {
    const keep = new Set(list);
    bitmaps.forEach((b, n) => {
      if (!keep.has(n)) {
        b.close();
        bitmaps.delete(n);
      }
    });
    wish = list.filter((n) => exists(n) && !bitmaps.has(n));
    hurry(wish);
    pump();
  }

  return {
    load,
    keepOnly,
    get: (n: number) => bitmaps.get(n),
    has: (n: number) => !exists(n) || bitmaps.has(n),
    destroy() {
      generation++;
      queue = [];
      bitmaps.forEach((b) => b.close());
      bitmaps.clear();
    },
  };
}
