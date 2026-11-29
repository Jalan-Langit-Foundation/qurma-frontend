"use client";

import * as React from "react";
import { countUpValue } from "@/lib/motion";

const DURATION_MS = 1200;
const numberFormat = new Intl.NumberFormat("id-ID");

function isInViewport(element: Element): boolean {
  const rect = element.getBoundingClientRect();
  return rect.bottom > 0 && rect.top < window.innerHeight;
}

export function CountUp({ value }: { value: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = React.useState(value);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || !document.documentElement.hasAttribute("data-motion")) {
      return;
    }
    if (isInViewport(element)) return;

    let frame = requestAnimationFrame(() => setDisplay(0));

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();

        const startedAt = performance.now();
        const tick = (now: number) => {
          const progress = (now - startedAt) / DURATION_MS;
          setDisplay(countUpValue(value, progress));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(element);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [value]);

  return (
    <span ref={ref} aria-hidden="true">
      {numberFormat.format(display)}
    </span>
  );
}
