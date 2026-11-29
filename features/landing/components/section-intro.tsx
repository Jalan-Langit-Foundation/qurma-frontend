import * as React from "react";
import { Reveal } from "@/components/motion";
import { splitWords } from "@/lib/motion";
import { cn } from "@/lib/utils";

/** Judul satu baris, atau dua baris dengan baris kedua berwarna brand. */
export type Headline = string | { line1: string; line2?: string };

interface EyebrowProps {
  as?: "p" | "h2" | "h3" | "span";
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export function Eyebrow({
  as: Tag = "p",
  id,
  className,
  children,
}: EyebrowProps) {
  return (
    <Tag
      id={id}
      className={cn(
        "font-heading text-xs font-semibold tracking-[0.14em] text-brand-strong uppercase",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

interface IndexNumberProps {
  /** Urutan mulai dari 1; ditampilkan dua digit: 01, 02, … */
  value: number;
  className?: string;
}

export function IndexNumber({ value, className }: IndexNumberProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "shrink-0 font-heading text-xs font-semibold text-brand-strong tabular-nums",
        className,
      )}
    >
      {String(value).padStart(2, "0")}
    </span>
  );
}

function headlineToText(headline: Headline): string {
  if (typeof headline === "string") return headline;
  return [headline.line1, headline.line2].filter(Boolean).join(" ");
}

/** Kata-kata dibungkus span agar bisa muncul berurutan; --i = urutan jeda. */
function RevealWords({ text, start }: { text: string; start: number }) {
  const words = splitWords(text);
  return words.map((word, index) => (
    <React.Fragment key={`${word}-${index}`}>
      <span
        className="reveal-word"
        style={{ "--i": start + index } as React.CSSProperties}
      >
        {word}
      </span>
      {index < words.length - 1 && " "}
    </React.Fragment>
  ));
}

/**
 * Judul untuk pembaca layar dibaca utuh lewat teks sr-only; versi per kata
 * hanya visual (aria-hidden). Mengembalikan jumlah kata untuk jeda berikutnya.
 */
function HeadlineText({ headline }: { headline: Headline }) {
  const line1 = typeof headline === "string" ? headline : headline.line1;
  const line2 = typeof headline === "string" ? undefined : headline.line2;
  const line1Count = splitWords(line1).length;

  return (
    <>
      <span className="sr-only">{headlineToText(headline)}</span>
      <span aria-hidden="true">
        {typeof headline === "string" ? (
          <RevealWords text={line1} start={1} />
        ) : (
          <>
            <span className="block">
              <RevealWords text={line1} start={1} />
            </span>
            {line2 && (
              <span className="block text-brand">
                <RevealWords text={line2} start={1 + line1Count} />
              </span>
            )}
          </>
        )}
      </span>
    </>
  );
}

const HEADING_CLASS = {
  split: "text-[34px] leading-[1.05] sm:text-5xl lg:text-[54px]",
  stacked: "text-[30px] leading-[1.1] sm:text-[42px]",
} as const;

interface SectionIntroProps {
  label?: string;
  headline: Headline;
  description?: React.ReactNode;
  layout?: "split" | "stacked";
  headingId?: string;
  className?: string;
  children?: React.ReactNode;
}

export function SectionIntro({
  label,
  headline,
  description,
  layout = "split",
  headingId,
  className,
  children,
}: SectionIntroProps) {
  const descriptionDelay = {
    "--i": splitWords(headlineToText(headline)).length + 2,
  } as React.CSSProperties;

  const heading = (
    <>
      {label && <Eyebrow className="reveal-item">{label}</Eyebrow>}
      <h2
        id={headingId}
        className={cn(
          "font-heading font-bold tracking-tight text-ink",
          typeof headline === "string" && "text-balance",
          HEADING_CLASS[layout],
          label && "mt-3",
        )}
      >
        <HeadlineText headline={headline} />
      </h2>
    </>
  );

  if (layout === "stacked") {
    return (
      <Reveal className={cn("flex flex-col items-start", className)}>
        {heading}
        {description && (
          <p
            className="reveal-item mt-4 max-w-md font-body text-base leading-relaxed text-body"
            style={descriptionDelay}
          >
            {description}
          </p>
        )}
        {children}
      </Reveal>
    );
  }

  return (
    <Reveal
      className={cn(
        "grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-16",
        className,
      )}
    >
      <div>{heading}</div>
      {description && (
        <p
          className="reveal-item max-w-md font-body text-base leading-relaxed text-body lg:pb-2"
          style={descriptionDelay}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
