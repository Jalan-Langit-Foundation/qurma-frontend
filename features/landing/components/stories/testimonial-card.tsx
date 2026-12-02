import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Testimonial } from "../../lib/content/testimonials";

export function TestimonialCard({
  item,
  tone,
}: {
  item: Testimonial;
  tone: "light" | "dark";
}) {
  const dark = tone === "dark";

  return (
    <figure
      className={cn(
        "flex w-full flex-col justify-between rounded-[28px] p-6 sm:p-8 lg:p-10",
        dark ? "bg-brand-ink text-white" : "bg-surface text-ink",
      )}
    >
      <div>
        <span
          aria-hidden="true"
          className={cn(
            "block font-heading text-7xl leading-[0.6] font-extrabold",
            dark ? "text-brand-sky" : "text-brand",
          )}
        >
          &ldquo;
        </span>
        <blockquote className="mt-6 font-heading text-lg leading-snug font-medium tracking-tight text-balance sm:text-xl lg:text-2xl">
          {item.quote}
        </blockquote>
      </div>

      <figcaption className="mt-10 flex items-center gap-4">
        {item.photo && (
          <Image
            src={item.photo}
            alt=""
            sizes="48px"
            className="h-12 w-12 shrink-0 rounded-full object-cover"
          />
        )}
        <div className="min-w-0">
          <p className="font-heading text-base font-bold">{item.name}</p>
          <p
            className={cn(
              "mt-0.5 font-body text-sm leading-relaxed",
              dark ? "text-white/80" : "text-muted",
            )}
          >
            {item.detail}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
