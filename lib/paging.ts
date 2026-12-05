/**
 * Turns input into page steps: one wheel/trackpad gesture, one swipe or one key press is one
 * step, however far it would have scrolled. The page itself never scrolls natively (overflow is
 * hidden); lib/character.ts moves it at the video's pace.
 */
export function createPaging(step: (dir: 1 | -1) => void) {
  const GESTURE_GAP = 250; // ms of silence that separates two wheel gestures
  let lastWheel = 0;
  let gestureUsed = false;
  let touchY: number | null = null;
  // a dialog (the resume drawer) is open: let it scroll and leave the page alone
  const dialogOpen = () => document.documentElement.dataset.drawer === "open";

  /** Let scrollable boxes (e.g. the phone copy sheet) scroll on their own first. */
  function innerScrolls(target: EventTarget | null, dir: number) {
    for (let el = target as HTMLElement | null; el && el !== document.body; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (!/(auto|scroll)/.test(style.overflowY) || el.scrollHeight <= el.clientHeight + 1) continue;
      if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  }

  function onWheel(e: WheelEvent) {
    if (e.ctrlKey || dialogOpen()) return; // pinch-zoom, or the drawer is scrolling
    const dir = e.deltaY > 0 ? 1 : -1;
    const now = performance.now();
    if (now - lastWheel > GESTURE_GAP) gestureUsed = false; // a new gesture
    lastWheel = now;
    if (innerScrolls(e.target, dir)) return;
    e.preventDefault();
    if (gestureUsed || Math.abs(e.deltaY) < 4) return;
    gestureUsed = true;
    step(dir);
  }

  function onTouchStart(e: TouchEvent) {
    touchY = e.touches[0].clientY;
  }
  function onTouchMove(e: TouchEvent) {
    if (touchY === null || dialogOpen()) return;
    const dy = touchY - e.touches[0].clientY;
    if (innerScrolls(e.target, dy > 0 ? 1 : -1)) return;
    if (e.cancelable) e.preventDefault();
    if (Math.abs(dy) < 40) return;
    touchY = null; // one step per swipe
    step(dy > 0 ? 1 : -1);
  }

  function onKey(e: KeyboardEvent) {
    if (dialogOpen() || (e.target as HTMLElement).closest("input, textarea, select, button, [contenteditable]")) return;
    const down = ["ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
    const up = ["ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
    if (!down && !up) return;
    e.preventDefault();
    if (!e.repeat) step(down ? 1 : -1);
  }

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("keydown", onKey);

  return () => {
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("touchmove", onTouchMove);
    window.removeEventListener("keydown", onKey);
  };
}
