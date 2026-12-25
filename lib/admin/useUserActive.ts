"use client";

import { useEffect, useState } from "react";

const IDLE_AFTER_MS = 5 * 60_000;
const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "focus"] as const;

/**
 * False once nobody has touched the page for five minutes.
 *
 * Use it to pause polling. React Query already stops polling in background
 * tabs, but a dashboard left visible keeps querying the database, and the
 * autosuspending Neon compute is billed for every hour it is kept awake.
 */
export function useUserActive(idleAfterMs = IDLE_AFTER_MS) {
  const [active, setActive] = useState(true);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const markActive = () => {
      clearTimeout(timer);
      setActive(true);
      timer = setTimeout(() => setActive(false), idleAfterMs);
    };

    markActive();
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, markActive, { passive: true }));
    return () => {
      clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, markActive));
    };
  }, [idleAfterMs]);

  return active;
}
