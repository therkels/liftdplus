import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Free 30-Day Dispensary Pilot | LIFTD+",
  robots: { index: false, follow: false },
};

export default function PilotPage() {
  return (
    <div className={styles.root}>
      <section className={styles.section}>
        <div className={styles.inner}>
          <p className={styles.eyebrow}>
            <span className={styles.eyebrowDot} aria-hidden />
            FREE 30-DAY IN-STORE PILOT
          </p>

          <h1 className={styles.headline}>
            Give first-time customers a better place to start.
          </h1>

          <p className={styles.body}>
            LIFTD+ gives first-time cannabis customers a 2-minute personalized
            guide before they reach the counter, so your budtenders start from a
            real conversation. No setup. No cost. No commitment.
          </p>

          <a
            href="mailto:erin@liftdplus.com?subject=LIFTD%2B%20Pilot%20Inquiry"
            className={styles.primaryCta}
          >
            Email Erin to book your pilot
          </a>

          <Link href="/" className={styles.secondaryLink}>
            See what your customers see
          </Link>

          <p className={styles.contact}>
            Erin Aloulou, Co-Founder · 240-426-7390 ·{" "}
            <a href="mailto:erin@liftdplus.com">erin@liftdplus.com</a>
          </p>
        </div>
      </section>
    </div>
  );
}
