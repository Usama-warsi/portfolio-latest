import type { Ref } from "react";
import { BarChart3, Briefcase, CheckCircle2, Code2, Download, GraduationCap, Heart } from "lucide-react";
import { about, profile } from "@/lib/content";
import s from "./Section.module.css";
import styles from "./About.module.css";

const ICONS = { code: Code2, briefcase: Briefcase, heart: Heart, grad: GraduationCap };

export default function About({ ref, active }: { ref: Ref<HTMLElement>; active: boolean }) {
  return (
    <section id="about" ref={ref} className={`${s.section} ${s.right}`} data-active={active}>
      <div className={s.content}>
        <p className={`${s.tag} ${s.glass}`}>About me</p>
        <h2 className={s.title}>
          Hi, I&apos;m {profile.firstName} <span aria-hidden="true">👋</span>
        </h2>
        <p className={s.lead}>
          {about.headline} <strong className={s.marker}>{about.highlight}</strong>
        </p>
        <p className={s.text}>{about.text}</p>

        <div className={styles.row}>
          <a className={s.btnYellow} href={profile.cvUrl} target="_blank" rel="noopener noreferrer">
            Download CV <Download size={18} />
          </a>
          <ul className={`${styles.focus} ${s.glass}`}>
            {about.focus.map((f) => (
              <li key={f}>
                <CheckCircle2 size={18} /> {f}
              </li>
            ))}
          </ul>
        </div>

        <ul className={styles.stats}>
          {about.stats.map((st) => {
            const Icon = ICONS[st.icon];
            return (
              <li key={st.value} className={s.glass}>
                <span className={`${s.iconTile} ${s[st.tone]}`}>
                  <Icon size={22} />
                </span>
                <strong>{st.value}</strong>
                <span>{st.label}</span>
                <BarChart3 className={`${styles.bars} ${s[st.tone]}`} size={26} aria-hidden="true" />
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
