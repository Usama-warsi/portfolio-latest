"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Briefcase, Code2, GraduationCap, X } from "lucide-react";
import { skills } from "@/lib/content";
import styles from "./ResumeDrawer.module.css";

export type ResumeTab = "experience" | "education" | "skills";

const TABS: { id: ResumeTab; label: string; Icon: typeof Briefcase }[] = [
  { id: "experience", label: "Experience", Icon: Briefcase },
  { id: "education", label: "Education", Icon: GraduationCap },
  { id: "skills", label: "Professional Skills", Icon: Code2 },
];

/** "My Resume" slide-over with the full experience, education and skills (like codrammer.com). */
export default function ResumeDrawer({
  tab,
  onTab,
  onClose,
}: {
  tab: ResumeTab | null;
  onTab: (t: ResumeTab) => void;
  onClose: () => void;
}) {
  const open = tab !== null;
  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  // the portal only exists in the browser; render it after hydration so server and client match
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const root = document.documentElement;
    if (!open) return;
    root.dataset.drawer = "open"; // lib/paging.ts leaves the page alone while this is set
    const last = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      delete root.dataset.drawer;
      window.removeEventListener("keydown", onKey);
      last?.focus?.();
    };
  }, [open, onClose]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [tab]);

  if (!mounted) return null;

  return createPortal(
    <div className={styles.root} data-open={open} aria-hidden={!open}>
      <div className={styles.backdrop} onClick={onClose} />
      <div
        ref={panelRef}
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="My resume"
        tabIndex={-1}
      >
        <div className={styles.head}>
          <p className={styles.title}>
            My <span>Resume</span>
          </p>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className={styles.tabs} role="tablist">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={styles.tab}
              onClick={() => onTab(id)}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        <div ref={bodyRef} className={styles.body} role="tabpanel">
          {tab === "experience" && (
            <ol className={styles.timeline}>
              {skills.experience.map((e) => (
                <li key={e.company} data-current={e.current ?? false}>
                  <span className={styles.when}>
                    {e.years}
                    {e.current && <em>Now</em>}
                  </span>
                  <h3>{e.role}</h3>
                  <p className={styles.where}>{e.company}</p>
                  <p>{e.text}</p>
                  <p className={styles.tags}>{e.detail}</p>
                </li>
              ))}
            </ol>
          )}

          {tab === "education" && (
            <ol className={`${styles.timeline} ${styles.edu}`}>
              {skills.education.map((e) => (
                <li key={e.title} data-current={e.current ?? false}>
                  <span className={styles.when}>
                    {e.years}
                    {e.current && <em>Now</em>}
                  </span>
                  <h3>{e.title}</h3>
                  <p className={styles.where}>{e.school}</p>
                  <p>{e.text}</p>
                </li>
              ))}
            </ol>
          )}

          {tab === "skills" && (
            <div className={styles.groups}>
              {skills.groups.map((g) => (
                <section key={g.title} className={styles.group}>
                  <h3>{g.title}</h3>
                  <ul>
                    {g.items.map(([name, pct]) => (
                      <li key={name}>
                        <span className={styles.skillRow}>
                          <span>{name}</span>
                          <b>{pct}%</b>
                        </span>
                        <span className={styles.track}>
                          <span style={{ transform: `scaleX(${pct / 100})` }} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
