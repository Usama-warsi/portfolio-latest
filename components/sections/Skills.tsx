"use client";

import { useState, type Ref } from "react";
import { ArrowRight, Briefcase, Code2, GraduationCap } from "lucide-react";
import { skills } from "@/lib/content";
import { TechLogo } from "../Icons";
import ResumeDrawer, { type ResumeTab } from "../ResumeDrawer";
import s from "./Section.module.css";
import styles from "./Skills.module.css";

/** Compact on the page: a row of logos, the latest job and the latest education. The rest opens in a drawer. */
export default function Skills({ ref, active }: { ref: Ref<HTMLElement>; active: boolean }) {
  const [tab, setTab] = useState<ResumeTab | null>(null);
  const job = skills.experience[0];
  const study = skills.education[0];

  return (
    <section id="skills" ref={ref} className={`${s.section} ${s.left}`} data-active={active}>
      <div className={s.content}>
        <p className={`${s.tag} ${s.glass}`}>Skills &amp; experience</p>
        <h2 className={s.title}>
          {skills.title}
          <br />
          <span className={s.yellow}>{skills.highlight}</span>
        </h2>
        <p className={s.text}>{skills.text}</p>

        <button type="button" className={`${styles.card} ${styles.click} ${s.glass}`} onClick={() => setTab("skills")}>
          <span className={styles.cardHead}>
            <span className={`${s.iconTile} ${s.red}`}>
              <Code2 size={22} />
            </span>
            <span>
              <span className={styles.h3}>Professional Skills</span>
              <span className={styles.sub}>Frontend, backend, CMS, DevOps and the tools around them.</span>
            </span>
            <span className={styles.more}>
              View all <ArrowRight size={16} />
            </span>
          </span>
          <span className={styles.logos}>
            {skills.highlights.map((name) => (
              <span key={name} className={styles.logo} title={name}>
                <TechLogo name={name} size={24} />
                <small>{name}</small>
              </span>
            ))}
          </span>
        </button>

        <div className={styles.split}>
          <button type="button" className={`${styles.card} ${styles.click} ${s.glass}`} onClick={() => setTab("experience")}>
            <span className={styles.cardHead}>
              <span className={`${s.iconTile} ${s.purple}`}>
                <Briefcase size={22} />
              </span>
              <span>
                <span className={styles.h3}>Experience</span>
                <span className={styles.sub}>{skills.experienceIntro}</span>
              </span>
            </span>
            <span className={styles.latest}>
              <strong>
                {job.years}
                {job.current && <em className={styles.now}>Now</em>}
              </strong>
              <span>
                {job.role} · <b>{job.company}</b>
              </span>
            </span>
            <span className={styles.more}>
              Full timeline ({skills.experience.length}) <ArrowRight size={16} />
            </span>
          </button>

          <button type="button" className={`${styles.card} ${styles.click} ${s.glass}`} onClick={() => setTab("education")}>
            <span className={styles.cardHead}>
              <span className={`${s.iconTile} ${s.amber}`}>
                <GraduationCap size={22} />
              </span>
              <span>
                <span className={styles.h3}>Education</span>
                <span className={styles.sub}>{skills.educationIntro}</span>
              </span>
            </span>
            <span className={styles.latest}>
              <strong>
                {study.years}
                {study.current && <em className={styles.now}>Now</em>}
              </strong>
              <span>
                {study.title} · <b>{study.school}</b>
              </span>
            </span>
            <span className={styles.more}>
              All education ({skills.education.length}) <ArrowRight size={16} />
            </span>
          </button>
        </div>
      </div>

      <ResumeDrawer tab={tab} onTab={setTab} onClose={() => setTab(null)} />
    </section>
  );
}
