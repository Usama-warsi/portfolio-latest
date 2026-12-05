import { profile } from "@/lib/content";
import styles from "./Nav.module.css";

export default function Nav() {
  return (
    <header className={styles.nav}>
      <a className={styles.logo} href="#home" aria-label="Codrammer, home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-96.webp" alt="Codrammer" width={288} height={96} />
      </a>
      <nav className={styles.links} aria-label="Primary">
        {profile.nav.map((item, i) => (
          <a key={item.href} href={item.href} data-index={i} data-keep={i === 0 || item.href === "#contact"}>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
