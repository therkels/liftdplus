"use client";

import { useEffect, useRef } from "react";

export default function PilotScrollTracker() {
  const milestoneReached = useRef<Set<number>>(new Set());

  useEffect(() => {
    const milestones = [25, 50, 75, 100];

    function onScroll() {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const pct = Math.round((scrollTop / docHeight) * 100);

      for (const milestone of milestones) {
        if (pct >= milestone && !milestoneReached.current.has(milestone)) {
          milestoneReached.current.add(milestone);
          window.gtag?.("event", "pilot_scroll", {
            depth_percent: milestone,
          });
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
