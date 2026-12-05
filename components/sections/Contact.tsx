"use client";

import { useState, type FormEvent, type Ref } from "react";
import { ArrowRight, CalendarCheck, FileText, Mail, MapPin, MessageSquare, User } from "lucide-react";
import { contact, profile } from "@/lib/content";
import { SocialIcon, WhatsAppIcon } from "../Icons";
import s from "./Section.module.css";
import styles from "./Contact.module.css";

const MAX = 500;

export default function Contact({ ref, active }: { ref: Ref<HTMLElement>; active: boolean }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  // Posted to the Worker (worker/index.ts), which forwards it to Slack.
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      form.reset();
      setMessage("");
      setStatus("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <section id="contact" ref={ref} className={`${s.section} ${s.right}`} data-active={active}>
      <div className={`${s.content} ${styles.wide}`}>
        <p className={`${s.tag} ${s.glass}`}>Get in touch</p>
        <h2 className={s.title}>
          {contact.title} <span className={s.yellow}>{contact.highlight}</span> {contact.rest}
        </h2>
        <p className={s.text}>{contact.text}</p>

        <div className={styles.grid}>
          <form className={`${styles.form} ${s.glass}`} onSubmit={send}>
            <div className={styles.two}>
              <label className={styles.field}>
                <User size={18} />
                <input name="name" placeholder="Your Name" required autoComplete="name" />
              </label>
              <label className={styles.field}>
                <Mail size={18} />
                <input name="email" type="email" placeholder="Your Email" required autoComplete="email" />
              </label>
            </div>
            <label className={styles.field}>
              <FileText size={18} />
              <input name="subject" placeholder="Subject" />
            </label>
            <label className={`${styles.field} ${styles.area}`}>
              <MessageSquare size={18} />
              <textarea
                name="message"
                placeholder="Your Message"
                required
                maxLength={MAX}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <small>
                {message.length}/{MAX}
              </small>
            </label>
            {/* honeypot for bots: hidden from people, ignored by the Worker when filled */}
            <input className={styles.trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button type="submit" className={`${s.btnYellow} ${styles.send}`} disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : status === "sent" ? "Message sent ✓" : "Send Message"}
              {status !== "sending" && status !== "sent" && <ArrowRight size={18} />}
            </button>
            <p className={styles.status} role="status" data-state={status}>
              {status === "sent" && "Thanks! I'll get back to you soon."}
              {status === "error" && (
                <>
                  {error} You can also email me at <a href={`mailto:${profile.email}`}>{profile.email}</a>.
                </>
              )}
            </p>
          </form>

          <div className={styles.info}>
            <a className={`${styles.item} ${s.glass}`} href={`mailto:${profile.email}`}>
              <span className={`${s.iconTile} ${s.amber}`}>
                <Mail size={20} />
              </span>
              <span>
                <strong>Email</strong>
                <small>{profile.email}</small>
              </span>
            </a>
            <a className={`${styles.item} ${s.glass}`} href={profile.whatsapp.href} target="_blank" rel="noopener noreferrer">
              <span className={`${s.iconTile} ${s.green}`}>
                <WhatsAppIcon size={20} />
              </span>
              <span>
                <strong>WhatsApp</strong>
                <small>{profile.whatsapp.label}</small>
              </span>
            </a>
            <div className={`${styles.item} ${s.glass}`}>
              <span className={`${s.iconTile} ${s.blue}`}>
                <MapPin size={20} />
              </span>
              <span>
                <strong>Location</strong>
                <small>{profile.location}</small>
              </span>
            </div>
            <div className={`${styles.item} ${s.glass}`}>
              <span className={`${s.iconTile} ${s.red}`}>
                <CalendarCheck size={20} />
              </span>
              <span>
                <strong>Availability</strong>
                <small>{profile.availability}</small>
              </span>
            </div>
            <p className={styles.follow}>Follow Me</p>
            <ul className={styles.socials}>
              {profile.socials.map((so) => (
                <li key={so.label}>
                  <a className={s.glass} href={so.href} target="_blank" rel="noopener noreferrer" aria-label={so.label}>
                    <SocialIcon label={so.label} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
