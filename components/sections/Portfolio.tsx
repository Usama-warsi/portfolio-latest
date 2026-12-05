"use client";

import { useState, type Ref } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { cdn } from "@/lib/cdn";
import { projects } from "@/lib/content";
import ProjectModal from "../ProjectModal";
import s from "./Section.module.css";
import styles from "./Portfolio.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Portfolio({ ref, active }: { ref: Ref<HTMLElement>; active: boolean }) {
  const [{ index, previous, direction }, setSlide] = useState({ index: 0, previous: null as number | null, direction: 1 });
  const setIndex = (next: number, pushDirection = 1) => setSlide((current) =>
    next === current.index ? current : { index: next, previous: current.index, direction: pushDirection }
  );
  const [details, setDetails] = useState(false);
  const go = (d: number) => previous === null && setIndex((index + d + projects.length) % projects.length, d);

  return (
    <section id="portfolio" ref={ref} className={`${s.section} ${s.right}`} data-active={active}>
      <div className={`${s.content} ${styles.wide}`}>
        <div className={styles.top}>
          <p className={`${s.tag} ${s.glass}`}>Portfolio</p>
          <div className={styles.counter}>
            <strong>{pad(index + 1)}</strong> / {pad(projects.length)}
            <span className={`${styles.arrows} ${s.glass}`}>
              <button type="button" onClick={() => go(-1)} aria-label="Previous project" disabled={projects.length < 2}>
                <ChevronLeft size={18} />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next project" disabled={projects.length < 2}>
                <ChevronRight size={18} />
              </button>
            </span>
          </div>
        </div>

        <div
          className={styles.slides}
          data-dir={previous === null ? undefined : direction}
          style={{ "--dir": direction } as React.CSSProperties}
        >
          {(previous === null ? [index] : [previous, index]).map((slideIndex, position) => {
            const p = projects[slideIndex];
            const leaving = previous !== null && position === 0;
            const upcoming = projects.map((_, k) => (slideIndex + 1 + k) % projects.length).slice(0, Math.min(3, projects.length - 1));
            return (
              <div key={`${leaving ? "out" : "current"}-${slideIndex}`}
                className={`${styles.projectSlide} ${previous !== null ? (leaving ? styles.outgoing : styles.incoming) : ""}`}
                aria-hidden={leaving || undefined} inert={leaving || undefined}
                onAnimationEnd={(event) => {
                  // the slide is over once the incoming page's own animation ends
                  if (!leaving && event.target === event.currentTarget && event.pseudoElement === "")
                    setSlide((current) => ({ ...current, previous: null }));
                }}>
        {/* 3D-tilted browser preview, like the design mockup, with the next projects behind it */}
        <div className={styles.stage}>
          {/* the next projects, stacked behind the preview like a deck; their edges peek out */}
          {upcoming.length > 0 && (
            <ul className={styles.deck} aria-label="Next projects">
              {upcoming.map((k, i) => (
                <li key={projects[k].title} style={{ "--i": i, zIndex: upcoming.length - i } as React.CSSProperties}>
                  <button type="button" onClick={() => setIndex(k)} aria-label={`Show ${projects[k].title}`}>
                    <span className={styles.miniChrome} aria-hidden="true">
                      <i /> <i /> <i />
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cdn(projects[k].image)} alt="" />
                    <span className={styles.stackLabel}>{projects[k].title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        <figure
          className={`${styles.browser} ${s.glass}`}
          onClick={() => setDetails(true)}
          role="button"
          tabIndex={0}
          aria-label={`Open ${p.title} details`}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setDetails(true))}
        >
          <div className={styles.chrome} aria-hidden="true">
            <i /> <i /> <i />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cdn(p.image)} alt={`${p.title} website`} />
        </figure>
        </div>

        <div>
          <div className={styles.info}>
            <h2 className={s.title}>{p.title}</h2>
            <p className={styles.meta}>
              {[p.type, p.year].filter(Boolean).join(" · ")}
            </p>
            <p className={s.text}>{p.text}</p>

            <div className={styles.actions}>
              <button type="button" className={s.btnYellow} onClick={() => setDetails(true)}>
                View Project <ArrowUpRight size={18} />
              </button>
              <a className={s.linkBtn} href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                Live Site <ExternalLink size={16} />
              </a>
            </div>
          </div>

        </div>
              </div>
            );
          })}
        </div>
      </div>
      <ProjectModal index={details ? index : null} onIndex={setIndex} onClose={() => setDetails(false)} />
    </section>
  );
}
