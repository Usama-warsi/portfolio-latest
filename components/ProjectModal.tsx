"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { cdn } from "@/lib/cdn";
import { projects } from "@/lib/content";
import styles from "./ProjectModal.module.css";

const pad = (n: number) => String(n).padStart(2, "0");

/** Full-screen project details, opened from "View Project". */
export default function ProjectModal({
  index,
  onIndex,
  onClose,
}: {
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const open = index !== null;
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // the portal only exists in the browser; render it after hydration so server and client match
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.dataset.drawer = "open"; // lib/paging.ts leaves the page alone while this is set
    const last = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (projects.length > 1 && e.key === "ArrowRight") onIndex(((index ?? 0) + 1) % projects.length);
      if (projects.length > 1 && e.key === "ArrowLeft") onIndex(((index ?? 0) - 1 + projects.length) % projects.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      delete root.dataset.drawer;
      window.removeEventListener("keydown", onKey);
      last?.focus?.();
    };
  }, [open, index, onClose, onIndex]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [index]);

  if (!mounted) return null;
  const p = projects[index ?? 0];
  const go = (d: number) => onIndex(((index ?? 0) + d + projects.length) % projects.length);

  return createPortal(
    <div className={styles.root} data-open={open} aria-hidden={!open}>
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label={`${p.title} project details`}
        tabIndex={-1}
      >
        <div className={styles.bar}>
          <p className={styles.count}>
            <strong>{pad((index ?? 0) + 1)}</strong> / {pad(projects.length)}
          </p>
          <div className={styles.barActions}>
            {projects.length > 1 && (
              <>
                <button type="button" className={styles.round} onClick={() => go(-1)} aria-label="Previous project">
                  <ChevronLeft size={20} />
                </button>
                <button type="button" className={styles.round} onClick={() => go(1)} aria-label="Next project">
                  <ChevronRight size={20} />
                </button>
              </>
            )}
            <button type="button" className={styles.round} onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        <div ref={bodyRef} className={styles.body} key={index ?? 0}>
          <figure className={styles.shot}>
            <div className={styles.chrome} aria-hidden="true">
              <i /> <i /> <i />
              <span>{p.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cdn(p.image)} alt={`${p.title} website`} />
          </figure>

          <div className={styles.info}>
            <p className={styles.meta}>
              {[p.type, p.year].filter(Boolean).join(" · ")}
            </p>
            <h2 className={styles.title}>{p.title}</h2>
            <p className={styles.text}>{p.text}</p>

            <h3 className={styles.h3}>Project highlights</h3>
            <ul className={styles.list}>
              {p.highlights.map((h) => (
                <li key={h}>
                  <CheckCircle2 size={18} /> {h}
                </li>
              ))}
            </ul>

            {p.tech.length > 0 && <h3 className={styles.h3}>Built with</h3>}
            <ul className={styles.chips}>
              {p.tech.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>

            <a className={styles.live} href={p.liveUrl} target="_blank" rel="noopener noreferrer">
              Visit Live Site <ExternalLink size={18} />
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
