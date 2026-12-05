"use client";

import { useEffect, useRef, useState } from "react";
import { createCharacter, type Zone } from "@/lib/character";
import { profile } from "@/lib/content";
import { createPaging } from "@/lib/paging";
import Hero from "./Hero";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Portfolio from "./sections/Portfolio";
import Contact from "./sections/Contact";
import styles from "./Experience.module.css";

const HIDE_DELAY = 1500; // ms a hero panel lingers after the cursor leaves its side

/** The browser never scrolls the page by itself; lib/character.ts moves it at the video's pace. */
function lockScroll(locked: boolean) {
  for (const el of [document.documentElement, document.body]) el.style.overflow = locked ? "hidden" : "";
}

/** The whole page: one character on a fixed canvas, the sections scrolling over it. */
export default function Experience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const skillsRef = useRef<HTMLElement>(null);
  const portfolioRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);

  const [nameShown, setNameShown] = useState(false);
  const [greetDone, setGreetDone] = useState(false);
  const [panel, setPanel] = useState<Zone | null>(null);
  const [interacted, setInteracted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [arrived, setArrived] = useState<number | null>(0);
  // picked on the client so the static HTML doesn't freeze the build day's quote
  const [quote, setQuote] = useState(profile.quotes[0]);
  useEffect(() => setQuote(profile.quotes[new Date().getDay()]), []);

  useEffect(() => {
    let hideTimer = 0;
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    lockScroll(true);

    const character = createCharacter({
      canvas: canvasRef.current!,
      stage: stageRef.current!,
      bubble: bubbleRef.current!,
      sections: [heroRef, aboutRef, skillsRef, portfolioRef, contactRef].map((r) => r.current!),
      onName: () => setNameShown(true),
      onGreetDone: () => setGreetDone(true),
      onZone: (zone) => {
        clearTimeout(hideTimer);
        if (zone) {
          setPanel(zone);
          setInteracted(true);
        } else {
          hideTimer = window.setTimeout(() => setPanel(null), HIDE_DELAY);
        }
      },
      onSection: setArrived,
      onProgress: setProgress,
      onReady: () => setReady(true),
    });
    const stopPaging = createPaging(character.step);

    // in-page links (nav, "Contact" button) go through the animation too
    const ids = ["home", "about", "skills", "portfolio", "contact"];
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const k = a ? ids.indexOf(a.hash.slice(1)) : -1;
      if (k < 0) return;
      e.preventDefault();
      character.goTo(k);
    };
    document.addEventListener("click", onClick);

    // the page's own scrollbar is hidden (the animation scrolls it); this thin yellow one shows where you are
    const onScroll = () => {
      const el = thumbRef.current;
      if (!el) return;
      const doc = document.documentElement.scrollHeight;
      const vh = window.innerHeight;
      const size = Math.max(vh / doc, 0.04);
      const pos = doc > vh ? window.scrollY / (doc - vh) : 0;
      el.style.height = `${size * 100}%`;
      el.style.transform = `translateY(${(pos * (1 - size)) / size * 100}%)`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      clearTimeout(hideTimer);
      lockScroll(false);
      stopPaging();
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      character.destroy();
    };
  }, []);

  return (
    <div ref={stageRef} className={styles.stage}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        role="img"
        aria-label="Animated character of Usama Shaheen"
      />
      <div className={styles.rail} aria-hidden="true">
        <span ref={thumbRef} />
      </div>

      <div className={styles.loader} data-done={ready} aria-hidden={ready} role="status">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.logo} src="/brand/logo-240.webp" alt="Codrammer" width={720} height={240} />
        <div className={styles.bar}>
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
        <p className={styles.percent}>{Math.round(progress * 100)}%</p>
      </div>

      <Hero
        ref={heroRef}
        bubbleRef={bubbleRef}
        nameShown={nameShown}
        greetDone={greetDone}
        panel={panel}
        interacted={interacted}
        quote={quote}
      />
      <About ref={aboutRef} active={arrived === 1} />
      <Skills ref={skillsRef} active={arrived === 2} />
      <Portfolio ref={portfolioRef} active={arrived === 3} />
      <Contact ref={contactRef} active={arrived === 4} />
    </div>
  );
}
