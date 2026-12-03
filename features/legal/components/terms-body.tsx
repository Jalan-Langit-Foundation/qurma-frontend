import * as React from "react";
import { cn } from "@/lib/utils";
import type { TermsDocument, TermsItem } from "../lib/types";

function TermsItemContent({ item }: { item: TermsItem }) {
  return (
    <>
      {item.term && (
        <strong className="font-semibold text-ink">{item.term} </strong>
      )}
      {item.text}
      {item.items && (
        <ol className="mt-3 list-[lower-alpha] space-y-2 pl-6">
          {item.items.map((sub) => (
            <li key={sub} className="pl-1">
              {sub}
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

const SIZES = {
  page: {
    root: "space-y-14 sm:space-y-16",
    section: "space-y-5",
    intro: "text-lg leading-relaxed text-muted sm:text-xl",
    heading: "text-2xl sm:text-3xl",
    text: "text-base sm:text-lg",
    marker: "marker:text-sm",
  },
  compact: {
    root: "space-y-8",
    section: "space-y-3",
    intro: "text-[15px] leading-relaxed text-body",
    heading: "text-lg",
    text: "text-sm sm:text-[15px]",
    marker: "marker:text-xs",
  },
} as const;

/**
 * Isi S&K (pengantar + seluruh bagian). Dipakai di halaman /syarat-ketentuan
 * (size "page") dan langkah 2 pendaftaran (size "compact").
 */
export function TermsBody({
  terms,
  size = "page",
  headingLevel = "h2",
}: {
  terms: TermsDocument;
  size?: keyof typeof SIZES;
  headingLevel?: "h2" | "h3";
}) {
  const styles = SIZES[size];
  const Heading = headingLevel;

  return (
    <div className={styles.root}>
      <p className={styles.intro}>{terms.intro}</p>

      {terms.sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-judul`}
          className={cn("scroll-mt-24", styles.section)}
        >
          <Heading
            id={`${section.id}-judul`}
            className={cn(
              "font-heading font-semibold tracking-tight text-ink",
              styles.heading,
            )}
          >
            {section.title}
          </Heading>
          {section.intro && (
            <p className={cn("leading-relaxed text-muted", styles.text)}>
              {section.intro}
            </p>
          )}
          <ol
            className={cn(
              "list-decimal space-y-3 pl-6 leading-relaxed text-muted marker:font-heading marker:font-semibold marker:text-slate-500",
              styles.text,
              styles.marker,
            )}
          >
            {section.items.map((item) => (
              <li key={item.text} className="pl-1">
                <TermsItemContent item={item} />
              </li>
            ))}
          </ol>
          {section.outro && (
            <p className={cn("leading-relaxed text-muted", styles.text)}>
              {section.outro}
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
