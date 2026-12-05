/*
 * The whole page is one continuous animation of one character, drawn on a fixed canvas.
 *
 * Hero (frames 1-480, the desk video):
 *   intro  -> working at the laptop
 *   greet  -> looks at the viewer and waves ("Hi"); the name appears mid-wave
 *   work   -> ping-pong typing loop over one of the working stretches of the video
 *   look   -> the video is one timeline: work, look left, work, look right, work, look up, work.
 *             When the cursor moves into a zone he walks along that timeline (forward or backward,
 *             frame by frame) to that look, then plays forward out of it and keeps working with
 *             the working stretch that follows it in the video, e.g. left -> work 299-312.
 *
 * Sections (the flow video):
 *   The page never scrolls by itself or by the browser: every scroll gesture becomes one step.
 *   Stepping to the next section plays that section's "enter" clip at the video's own speed, and
 *   the page scrolls in sync with it, so however hard someone scrolls, the motion is always the
 *   video's pace. On arrival he idles (ping-pong) and the section's copy fades in. Going back up or
 *   jumping several sections crossfades him to the target while the page glides there.
 */

import { createFrameStore, exists, g, HERO_FRAMES, pickSet } from "./frames";
import { FLOW_FOCUS } from "./flowFocus";

export const FPS = 24;
type Range = [number, number];
/** [from, to, speed]: frames played one by one; speed 2 shows every frame at 48fps. */
type Clip = [number, number, number];
export type Zone = "left" | "right" | "up";

/* ---------- hero ---------- */
const SEG = {
  intro: [1, 44] as Range,
  greet: [45, 168] as Range,
};
//   work 169-260 | left 261-276 | out 277-298 | work 299-312 | right 313-325 | out 326-346 |
//   work 347-362 | up 363-373 | out 374-398 | work 399-480
const WORK: Range[] = [
  [169, 260], // 0: after the greeting, before looking left
  [299, 312], // 1: after left (short: played once, then joins stretch 3)
  [347, 362], // 2: after right (short: played once, then joins stretch 3)
  [399, 480], // 3: after up
];
// Where the short stretches continue in the long one: the most similar frame in 399-480.
const JOIN: Record<number, number> = { 1: 459, 2: 399 };
const LOOK: Record<Zone, { turn: Range; out: Range; post: number }> = {
  left: { turn: [261, 276], out: [277, 298], post: 1 },
  right: { turn: [313, 325], out: [326, 346], post: 2 },
  up: { turn: [363, 373], out: [374, 398], post: 3 },
};
// Walk along the timeline only if the look is this close; otherwise jump next to it (crossfaded).
const MAX_WALK = 45;
const CUE = { bubbleIn: 84, name: 96, bubbleOut: 140 };

/* ---------- sections (flow video frame numbers), all played at the video's speed ---------- */
// enter: contiguous clips played when arriving from the section above; every frame is shown, the
// near-still stretch while he stands at the desk just plays faster. idle: his loop in the section.
const SECTIONS_SRC: ({ enter: Clip[]; idle: Range } | null)[] = [
  null, // 0: hero
  // about: gets up, stands (1124-1203), walks left, crosses arms; played faster, every frame shown
  { enter: [[1074, 1123, 1.5], [1124, 1203, 2.5], [1204, 1346, 1.5]], idle: [1346, 1462] },
  { enter: [[1462, 1650, 1]], idle: [1650, 1932] }, // skills: walks right, points at the content
  { enter: [[1932, 2052, 1]], idle: [2052, 2160] }, // portfolio: walks back left, crosses arms
  { enter: [[2160, 2302, 1]], idle: [2302, 2390] }, // contact: steps forward and waves
];
const SECTIONS = SECTIONS_SRC.map((s) =>
  s && {
    enter: s.enter.map(([a, b, v]) => [g(a), g(b), v] as Clip),
    idle: [g(s.idle[0]), g(s.idle[1])] as Range,
  },
);
/** Duration of a clip list in real-time frames (what the page scroll is spread over). */
const clipTime = (clips: Clip[]) => clips.reduce((t, [a, b, v]) => t + (b - a + 1) / v, 0);

// Where the head sits inside the hero frames (fractions of width/height).
const HEAD = { x: 0.49, y: 0.3 };

const IDLE_GLANCE = 10000; // ms without interaction before a random glance
const FADE_MS = 160; // crossfade for jumps between non-adjacent frames
const JUMP_FADE_MS = 500; // crossfade when jumping between sections
const VIDEO_SWITCH_FADE_MS = 700; // desk video -> flow video when leaving the hero (different renders)
const GLIDE_MS = 1100; // page glide for jumps and scrolling inside a tall section
// Decoded frames kept around the playhead. A decoded 4K frame is ~33MB, so this stays small;
// decoding one takes ~10ms, far quicker than the 42ms a frame is on screen.
const DECODE_BEHIND = 3;
const DECODE_AHEAD = 12;
// Frames downloaded before the loader hides: just the opening of the hero (~2.5s of animation,
// a few MB). Everything else streams in behind while he plays, in playback order; a frame he
// needs that isn't here yet jumps the queue (and playback holds on it rather than skipping).
const PRELOAD_FRAMES = 60;

type Options = {
  canvas: HTMLCanvasElement;
  /** Receives --hx / --hy / --s (head position and scene width, px) for positioning the hero copy. */
  stage: HTMLElement;
  bubble: HTMLElement;
  /** Page sections in order; index 0 is the hero. */
  sections: HTMLElement[];
  onName: () => void;
  onGreetDone: () => void;
  onZone: (zone: Zone | null) => void;
  /** Section whose copy should be shown (he has arrived there), or null while moving. */
  onSection: (index: number | null) => void;
  onProgress: (fraction: number) => void;
  onReady: () => void;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const inWork = (f: number) => WORK.some(([a, b]) => f >= a && f <= b);
const focusOf = (n: number) => (n > HERO_FRAMES ? FLOW_FOCUS[n - HERO_FRAMES - 1] ?? 0.5 : HEAD.x);

/** Cover the whole screen with the 16:9 frame, keeping him (horizontal `focus`) in view (CSS px). */
function computeLayout(cw: number, ch: number, focus: number) {
  const scale = Math.max(cw / 16, ch / 9);
  const w = 16 * scale, h = 9 * scale;
  return {
    w,
    h,
    x: clamp(cw * 0.5 - focus * w, cw - w, 0),
    // keep the head fairly low so the nav and the name fit above it on short screens
    y: clamp(ch * 0.42 - HEAD.y * h, ch - h, 0),
  };
}

export function createCharacter(opts: Options) {
  const { canvas, stage, bubble, sections } = opts;
  const ctx = canvas.getContext("2d")!;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = createFrameStore(pickSet());

  let cancelled = false;
  let raf = 0;
  const timers: number[] = [];
  const isCancelled = () => cancelled;

  /* ---------- drawing ---------- */
  let dpr = 1;
  let layout = computeLayout(1, 1, HEAD.x);
  let lastVars = "";
  let lastKey = "";

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastKey = "";
    }
  }

  function head() {
    return { x: layout.x + HEAD.x * layout.w, y: layout.y + HEAD.y * layout.h };
  }

  let shown = 0; // frame currently on the canvas
  let fadeFrom = 0; // frame we are crossfading from
  let fadeStart = 0;
  let fadeMs = FADE_MS;
  let nextFadeMs = FADE_MS;

  function draw(n: number, now: number) {
    const img = store.get(n);
    if (!img) return; // not decoded yet: keep the previous picture
    const fading = fadeFrom !== 0 && now - fadeStart < fadeMs;
    const key = `${n}|${canvas.width}x${canvas.height}`;
    if (key === lastKey && !fading) return;
    lastKey = key;

    if (n !== shown && shown && Math.abs(n - shown) > 3 && store.get(shown)) {
      fadeFrom = shown; // non-adjacent frames: blend instead of cutting
      fadeStart = now;
      fadeMs = nextFadeMs;
    }
    nextFadeMs = FADE_MS;

    layout = computeLayout(canvas.clientWidth, canvas.clientHeight, focusOf(n));
    const [dx, dy, dw, dh] = [layout.x * dpr, layout.y * dpr, layout.w * dpr, layout.h * dpr];
    const from = fadeFrom ? store.get(fadeFrom) : undefined;
    const t = from ? Math.min(1, (now - fadeStart) / fadeMs) : 1;
    if (from && t < 1) {
      ctx.drawImage(from, dx, dy, dw, dh);
      ctx.globalAlpha = t * t * (3 - 2 * t);
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    } else {
      fadeFrom = 0;
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    shown = n;

    const h = head();
    const vars = `${h.x}|${h.y}|${layout.w}`;
    if (vars !== lastVars) {
      lastVars = vars;
      stage.style.setProperty("--hx", `${h.x}px`);
      stage.style.setProperty("--hy", `${h.y}px`);
      stage.style.setProperty("--s", `${layout.w}px`);
    }
  }

  /* ---------- state ---------- */
  type Mode = "intro" | "greet" | "work" | "walk" | "out" | "travel" | "idle";
  let mode: Mode = "intro";
  let frame = SEG.intro[0];
  let stretch = 0;
  let workDir = 1;
  let look: Zone = "left";
  let goal = 0;
  let walkDir = 1;

  let section = 0;
  let clips: Clip[] = [];
  let clip = 0;
  let travelled = 0; // time of the enter clip already played, in real-time frames (drives the page scroll)
  let idleDir = 1;

  // page glide (the browser never scrolls on its own; overflow is hidden)
  let glide: { from: number; to: number; start: number; ms: number; done?: () => void } | null = null;
  let travelScroll: { from: number; to: number } | null = null;

  const moving = () => mode === "travel" || glide !== null;

  /* ---------- pointer -> zone (hero only) ---------- */
  let greetDone = false;
  let zone: Zone | null = null;
  let pending: Zone | null = null;
  let lastInteraction = performance.now();

  function zoneFor(x: number, y: number): Zone | null {
    const h = head();
    const dx = (x - h.x) / window.innerWidth;
    const dy = (y - h.y) / window.innerHeight;
    const stay = (z: Zone) => (zone === z ? 0.04 : 0); // hysteresis: easier to stay in a zone
    if (dy < -(0.14 - stay("up")) && Math.abs(dx) < 0.16 + stay("up")) return "up";
    if (dx < -(0.12 - stay("left"))) return "left";
    if (dx > 0.12 - stay("right")) return "right";
    return null;
  }

  function setZone(z: Zone | null) {
    if (z === zone) return;
    zone = z;
    opts.onZone(z);
    if (z) pending = z;
  }

  const onPointer = (e: PointerEvent) => {
    lastInteraction = performance.now();
    if (greetDone && section === 0 && !moving()) setZone(zoneFor(e.clientX, e.clientY));
  };
  const onLeave = () => {
    if (greetDone) setZone(null);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);

  /** Head for zone z along the hero timeline from wherever we are. */
  function plan(z: Zone) {
    const { turn, out } = LOOK[z];
    const peak = turn[1];
    const back = out[0];
    look = z;
    mode = "walk";
    if (frame <= peak && peak - frame <= MAX_WALK) goal = peak;
    else if (frame >= back && frame - back <= MAX_WALK) goal = back;
    else if (frame < peak) {
      frame = turn[0];
      goal = peak;
    } else {
      frame = out[1] + 1;
      goal = back;
    }
    walkDir = goal >= frame ? 1 : -1;
  }

  function leaveHero() {
    pending = null;
    setZone(null);
    bubble.dataset.visible = "false";
  }

  const sectionTop = (k: number) => sections[k].offsetTop;

  function startGlide(to: number, ms: number, done?: () => void) {
    glide = { from: window.scrollY, to, start: performance.now(), ms, done };
  }

  /*
   * Section copy reveals with his movement: each section gets --enter (0..1) and its content
   * fades/slides in as he walks there, while the section he leaves fades out.
   */
  let change: { from: number; to: number } | null = null;
  const enterValues: number[] = [];
  const pinValues: number[] = [];
  function setEnter(k: number, v: number, pinned: boolean) {
    const r = Math.round(v * 1000) / 1000;
    if (enterValues[k] !== r) {
      enterValues[k] = r;
      sections[k].style.setProperty("--enter", String(r));
    }
    // --pin keeps the copy at its final place on screen while the page scrolls underneath,
    // so it only slides in sideways instead of rising from the bottom
    const pin = pinned ? Math.round(window.scrollY - sectionTop(k)) : 0;
    if (pinValues[k] !== pin) {
      pinValues[k] = pin;
      sections[k].style.setProperty("--pin", `${pin}px`);
    }
  }
  function showEnter(p: number) {
    sections.forEach((_, k) => {
      if (!change) setEnter(k, k === section ? 1 : 0, false);
      else if (k === change.to) setEnter(k, p, true);
      else if (k === change.from) setEnter(k, 1 - clamp(p * 2.5, 0, 1), true);
      else setEnter(k, 0, false);
    });
  }

  /** Walk to the next section: his enter clip plays at video speed and the page follows it. */
  function travel(k: number) {
    opts.onSection(null);
    change = { from: section, to: k };
    if (section === 0) leaveHero();
    section = k;
    clips = SECTIONS[k]!.enter;
    clip = 0;
    travelled = 0;
    mode = "travel";
    frame = clips[0][0];
    nextFadeMs = k === 1 ? VIDEO_SWITCH_FADE_MS : JUMP_FADE_MS;
    travelScroll = { from: window.scrollY, to: sectionTop(k) };
  }

  /** Crossfade straight to section k while the page glides there (going up, or skipping). */
  function jump(k: number) {
    opts.onSection(null);
    change = { from: section, to: k };
    if (section === 0) leaveHero();
    section = k;
    nextFadeMs = JUMP_FADE_MS;
    if (k === 0) {
      mode = "work"; // back at the desk: carry on with the long working stretch
      stretch = 3;
      workDir = -1;
      frame = WORK[3][1];
      lastInteraction = performance.now();
    } else {
      mode = "idle";
      idleDir = 1;
      frame = SECTIONS[k]!.idle[0];
    }
    startGlide(sectionTop(k), GLIDE_MS, () => {
      change = null;
      if (k > 0) opts.onSection(k);
    });
  }

  function arrive() {
    mode = "idle";
    idleDir = 1; // the enter clip ends exactly where the idle loop starts
    frame = SECTIONS[section]!.idle[0];
    travelScroll = null;
    change = null;
    window.scrollTo(0, sectionTop(section));
    opts.onSection(section);
  }

  /** Go to section k (nav links, buttons). */
  function goTo(k: number) {
    if (!greetDone || moving() || k === section || !sections[k]) return;
    if (k === section + 1 && !reduceMotion) travel(k);
    else jump(k);
  }

  /** One scroll gesture. Tall sections are scrolled through first. */
  function stepPage(dir: 1 | -1) {
    if (!greetDone || moving()) return;
    const vh = window.innerHeight;
    const y = window.scrollY;
    const top = sectionTop(section);
    const bottom = top + sections[section].offsetHeight;
    if (dir > 0) {
      if (bottom > y + vh + 4) return startGlide(Math.min(y + vh * 0.85, bottom - vh), GLIDE_MS * 0.7);
      goTo(section + 1);
    } else {
      if (y > top + 4) return startGlide(Math.max(top, y - vh * 0.85), GLIDE_MS * 0.7);
      if (section > 0) goTo(section - 1);
    }
  }

  /* ---------- per-tick logic (24 per second) ---------- */
  const ready = (n: number) => store.has(n);

  /** Advance one video frame. Returns false when the next frame isn't decoded yet (hold). */
  function step(now: number): boolean {
    switch (mode) {
      case "intro":
        if (!ready(frame + 1)) return false;
        if (++frame > SEG.intro[1]) {
          mode = "greet";
          frame = SEG.greet[0];
        }
        return true;

      case "greet":
        if (!ready(frame + 1)) return false;
        frame++;
        if (frame === CUE.bubbleIn) bubble.dataset.visible = "true";
        if (frame === CUE.name) opts.onName();
        if (frame === CUE.bubbleOut) bubble.dataset.visible = "false";
        if (frame > SEG.greet[1]) {
          mode = "work";
          stretch = 0;
          workDir = 1;
          frame = WORK[0][0];
          greetDone = true;
          lastInteraction = now;
          opts.onGreetDone();
        }
        return true;

      case "work": {
        let next = frame + workDir;
        const joining = next > WORK[stretch][1] && JOIN[stretch] !== undefined;
        if (joining) next = JOIN[stretch];
        if (!ready(next)) return false;
        frame = next;
        if (joining) {
          stretch = 3;
          workDir = 1;
        }
        if (frame >= WORK[stretch][1] && JOIN[stretch] === undefined) {
          frame = WORK[stretch][1];
          workDir = -1;
        }
        if (frame <= WORK[stretch][0]) {
          frame = WORK[stretch][0];
          workDir = 1;
        }
        if (!pending && !zone && now - lastInteraction > IDLE_GLANCE) {
          const zones: Zone[] = ["left", "right", "up"];
          pending = zones[Math.floor(Math.random() * zones.length)];
          lastInteraction = now;
        }
        if (pending && section === 0) {
          const z = pending;
          pending = null;
          plan(z);
        }
        return true;
      }

      case "walk": {
        if (pending && pending !== look) {
          const z = pending;
          pending = null;
          plan(z);
          return true;
        }
        pending = null;
        const speed = inWork(frame) && inWork(frame + walkDir) ? 2 : 1;
        let next = frame + walkDir * speed;
        if ((walkDir > 0 && next >= goal) || (walkDir < 0 && next <= goal)) next = goal;
        if (!ready(next)) return false;
        frame = next;
        if (frame === goal) mode = "out";
        return true;
      }

      case "out": {
        if (pending && pending !== look) {
          const z = pending;
          pending = null;
          plan(z);
          return true;
        }
        pending = null;
        if (!ready(frame + 1)) return false;
        const post = LOOK[look].post;
        if (++frame >= WORK[post][0]) {
          frame = WORK[post][0];
          stretch = post;
          workDir = 1;
          mode = "work";
        }
        return true;
      }

      case "travel": {
        let next = frame + 1;
        let nextClip = clip;
        if (next > clips[clip][1]) {
          if (clip === clips.length - 1) {
            arrive();
            return true;
          }
          nextClip = clip + 1;
          next = clips[nextClip][0];
        }
        if (!ready(next)) return false;
        travelled += 1 / clips[clip][2];
        clip = nextClip;
        frame = next;
        return true;
      }

      case "idle": {
        const [a, b] = SECTIONS[section]!.idle;
        const next = clamp(frame + idleDir, a, b);
        if (!ready(next)) return false;
        frame = next;
        if (frame >= b) idleDir = -1;
        if (frame <= a) idleDir = 1;
        return true;
      }
    }
  }

  /** Decode what will be needed next, drop everything else. */
  function planDecode() {
    const list: number[] = [];
    const add = (n: number) => {
      if (exists(n)) list.push(n);
    };
    add(frame);
    if (mode === "travel") {
      // follow the clips, across the cut, into the idle loop
      let f = frame;
      let c = clip;
      for (let i = 0; i < DECODE_AHEAD; i++) {
        f++;
        if (f > clips[c][1]) {
          if (c === clips.length - 1) {
            for (let j = 0; j < 4; j++) add(SECTIONS[section]!.idle[0] + j);
            break;
          }
          f = clips[++c][0];
        }
        add(f);
      }
    } else if (mode === "intro" || mode === "greet") {
      for (let i = 1; i <= DECODE_AHEAD; i++) add(frame + i); // intro and greet are contiguous
    } else {
      // ahead in the direction he is playing (loops ping-pong, glances walk backwards too)
      const dir = mode === "work" ? workDir : mode === "walk" ? walkDir : mode === "idle" ? idleDir : 1;
      for (let i = 1; i <= DECODE_AHEAD; i++) add(frame + dir * i);
      for (let i = 1; i <= DECODE_BEHIND; i++) add(frame - dir * i);
      // the short working stretch after a glance continues elsewhere in the video
      if ((mode === "work" || mode === "out") && JOIN[stretch] !== undefined) {
        for (let i = 0; i < 4; i++) add(JOIN[stretch] + i);
      }
      if (mode === "out") {
        const post = LOOK[look].post;
        if (JOIN[post] !== undefined) for (let i = 0; i < 4; i++) add(JOIN[post] + i);
      }
    }
    // be ready for the next likely move without waiting
    if (greetDone && mode !== "travel") {
      const next = SECTIONS[section + 1];
      if (next) for (let j = 0; j < 2; j++) add(next.enter[0][0] + j);
      if (section === 0) for (const z of ["left", "right", "up"] as Zone[]) add(LOOK[z].turn[0]);
    }
    if (shown) add(shown);
    if (fadeFrom) add(fadeFrom);
    store.keepOnly(list);
  }

  /* ---------- loop ---------- */
  let acc = 0;
  let prev = 0;
  function loop(now: number) {
    if (!prev) prev = now;
    const dt = Math.min(now - prev, 250);
    acc += dt;
    prev = now;
    // At most one frame per screen refresh, so every frame is actually seen; a faster clip
    // shows every frame with less time each. If the screen can't keep up, playback waits.
    const tickMs = 1000 / FPS / (mode === "travel" ? clips[clip][2] : 1);
    if (acc >= tickMs) {
      if (step(now)) acc = Math.min(acc - tickMs, tickMs);
      else acc = 0; // waiting for a decode: hold, never skip or rush to catch up
    }
    const frameMs = 1000 / FPS;

    // the page scroll follows his walk, or glides
    let enter = 1;
    if (travelScroll && mode === "travel") {
      const p = clamp((travelled + acc / frameMs) / clipTime(clips), 0, 1);
      window.scrollTo(0, travelScroll.from + (travelScroll.to - travelScroll.from) * easeInOutSine(p));
      enter = p;
    } else if (glide) {
      const p = clamp((now - glide.start) / glide.ms, 0, 1);
      window.scrollTo(0, glide.from + (glide.to - glide.from) * easeInOut(p));
      enter = p;
      if (p >= 1) {
        const done = glide.done;
        glide = null;
        done?.();
      }
    }
    showEnter(enter);
    const root = document.documentElement;
    const scrolled = String(window.scrollY > 8);
    if (root.dataset.scrolled !== scrolled) root.dataset.scrolled = scrolled;
    if (root.dataset.section !== String(section)) root.dataset.section = String(section);

    planDecode();
    draw(frame, now);
    raf = requestAnimationFrame(loop);
  }

  const onResize = () => {
    resize();
    lastKey = "";
    if (!moving()) window.scrollTo(0, sectionTop(section));
  };
  window.addEventListener("resize", onResize);

  /* ---------- boot: download the hero and the first sections, the rest streams in behind ---------- */
  (async () => {
    resize();
    const first: number[] = [];
    for (let n = SEG.intro[0]; n <= SEG.greet[1]; n++) first.push(n);
    // the loader only waits for the first PRELOAD_FRAMES hero frames
    await store.load(first, PRELOAD_FRAMES, opts.onProgress, isCancelled);
    if (cancelled) return;

    if (reduceMotion) {
      // no animation: a still of him working; sections swap without walking
      mode = "work";
      frame = WORK[0][0];
      greetDone = true;
    }

    // decode the opening frames before showing anything
    planDecode();
    await new Promise<void>((resolve) => {
      const check = () => {
        if (cancelled || store.get(frame)) resolve();
        else timers.push(window.setTimeout(check, 30));
      };
      check();
    });
    if (cancelled) return;
    opts.onReady();
    if (reduceMotion) {
      opts.onName();
      opts.onGreetDone();
    }
    raf = requestAnimationFrame(loop);
  })();

  return {
    goTo,
    step: stepPage,
    destroy() {
      cancelled = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      store.destroy();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onResize);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      delete document.documentElement.dataset.scrolled;
      delete document.documentElement.dataset.section;
    },
  };
}
