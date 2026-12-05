import type { Ref, RefObject } from "react";
import type { Zone } from "@/lib/character";
import { profile } from "@/lib/content";
import styles from "./Hero.module.css";

type Props = {
  ref: Ref<HTMLElement>;
  bubbleRef: RefObject<HTMLDivElement | null>;
  nameShown: boolean;
  greetDone: boolean;
  panel: Zone | null;
  interacted: boolean;
  quote: string;
};

/** Copy around the character at the desk; the character itself is on the page canvas. */
export default function Hero({ ref, bubbleRef, nameShown, greetDone, panel, interacted, quote }: Props) {
  const focusable = (z: Zone) => (panel === z ? 0 : -1);

  return (
    <section id="home" ref={ref} className={styles.hero}>
      <div ref={bubbleRef} className={styles.bubble} data-visible="false" aria-hidden="true">
        <span>Hi there! 👋</span>
      </div>

      {/* the name appears with the wave and stays: first name left of him, last name right */}
      <h1 className={styles.srOnly}>
        {profile.firstName} {profile.lastName}
      </h1>
      <p className={`${styles.word} ${styles.wordLeft}`} data-visible={nameShown} aria-hidden="true">
        {profile.firstName}
      </p>
      <p className={`${styles.word} ${styles.wordRight}`} data-visible={nameShown} aria-hidden="true">
        {profile.lastName}
      </p>

      {/* panels under each half of the name, shown when the cursor moves to that side */}
      <div className={`${styles.panel} ${styles.panelLeft}`} data-visible={panel === "left"}>
        <p className={styles.role}>{profile.roles[0]}</p>
        <p className={styles.intro}>{profile.intro}</p>
      </div>

      <div className={`${styles.panel} ${styles.panelRight}`} data-visible={panel === "right"}>
        <p className={styles.kicker}>Let&apos;s work together</p>
        <div className={styles.cta}>
          <a className={`${styles.btn} ${styles.btnPrimary}`} href={profile.cvUrl} target="_blank" rel="noopener noreferrer" tabIndex={focusable("right")}>
            Download CV
          </a>
          <a className={`${styles.btn} ${styles.btnGhost}`} href="#contact" tabIndex={focusable("right")}>
            Contact
          </a>
        </div>
        <ul className={styles.social} aria-label="Social links">
          {profile.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" tabIndex={focusable("right")}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className={`${styles.panel} ${styles.panelUp}`} data-visible={panel === "up"}>
        <p className={styles.tagline}>“{quote}”</p>
      </div>

      <p className={styles.hint} data-visible={greetDone && !interacted} aria-hidden="true">
        <span className={styles.arrow}>←</span>
        <span className={styles.hintPointer}> move your cursor around </span>
        <span className={styles.hintTouch}> tap left or right </span>
        <span className={styles.arrow}>→</span>
      </p>
    </section>
  );
}
