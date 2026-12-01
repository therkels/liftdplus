"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./pilot.module.css";

type PilotSlideshowProps = {
  className?: string;
  children: ReactNode;
};

export default function PilotSlideshow({ className, children }: PilotSlideshowProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add(styles.isPlaying);
            obs.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${styles.slides}${className ? ` ${className}` : ""}`}
    >
      {children}
    </div>
  );
}
