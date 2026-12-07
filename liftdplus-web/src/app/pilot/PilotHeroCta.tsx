"use client";

import styles from "./pilot.module.css";

export default function PilotHeroCta() {
  return (
    <a
      className={styles.btn}
      href="#pilot-form"
      onClick={() => {
        window.gtag?.("event", "pilot_cta_clicked");
      }}
    >
      Book a pilot call
    </a>
  );
}
