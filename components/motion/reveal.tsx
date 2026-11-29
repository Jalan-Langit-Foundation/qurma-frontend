"use client";

import * as React from "react";

function markMotionReady(): boolean {
  const root = document.documentElement;
  if (!root.hasAttribute("data-motion")) return false;
  root.setAttribute("data-motion", "ready");
  return true;
}

interface RevealProps {
  className?: string;
  children: React.ReactNode;
}

export function Reveal({ className, children }: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = React.useState(false);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || !markMotionReady()) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setRevealed(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-reveal=""
      data-revealed={revealed ? "" : undefined}
      className={className}
    >
      {children}
    </div>
  );
}
