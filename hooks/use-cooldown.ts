"use client";

import * as React from "react";

export function useCooldown() {
  const [until, setUntil] = React.useState<number | null>(null);
  const [now, setNow] = React.useState(0);

  React.useEffect(() => {
    if (until === null) return;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= until) setUntil(null);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [until]);

  const secondsLeft =
    until === null ? 0 : Math.max(0, Math.ceil((until - now) / 1000));

  const start = React.useCallback((seconds: number) => {
    const current = Date.now();
    setNow(current);
    setUntil(current + seconds * 1000);
  }, []);

  return { secondsLeft, isCoolingDown: secondsLeft > 0, start };
}
