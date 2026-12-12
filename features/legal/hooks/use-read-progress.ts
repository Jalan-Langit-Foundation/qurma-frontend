"use client";

import * as React from "react";
import { readProgressPercent } from "../lib/read-progress";

export function useReadProgress<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [percent, setPercent] = React.useState(0);

  const measure = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const next = readProgressPercent(
      el.scrollTop,
      el.scrollHeight,
      el.clientHeight,
    );
    setPercent((prev) => Math.max(prev, next));
  }, []);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure]);

  return { ref, percent, done: percent >= 100 };
}
