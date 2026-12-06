import * as React from "react";
import { Building2, Globe, Mail, MapPin, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TermsDocument, TermsItem, TermsOrganizer } from "../lib/types";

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

function OrganizerRow({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-strong"
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 pt-1">
        <span className="sr-only">{label}: </span>
        {children}
      </span>
    </li>
  );
}

const linkClass =
  "font-medium break-words text-brand-strong underline-offset-4 hover:underline focus-ring rounded-sm";

/** Kartu identitas Penyelenggara dengan ikon kontak, di akhir S&K. */
function OrganizerCard({
  organizer,
  headingLevel,
  textClass,
}: {
  organizer: TermsOrganizer;
  headingLevel: "h2" | "h3";
  textClass: string;
}) {
  const Heading = headingLevel;

  return (
    <section
      aria-labelledby="identitas-penyelenggara-judul"
      className="rounded-[28px] border border-line bg-surface p-5 sm:p-7"
    >
      <Heading
        id="identitas-penyelenggara-judul"
        className="font-heading text-xs font-semibold tracking-[0.14em] text-brand-strong uppercase"
      >
        {organizer.title}
      </Heading>
      <ul className={cn("mt-4 space-y-4 leading-relaxed text-body", textClass)}>
        <OrganizerRow icon={Building2} label="Nama">
          <span className="font-heading font-semibold text-ink">
            {organizer.name}
          </span>
        </OrganizerRow>
        <OrganizerRow icon={MapPin} label="Alamat">
          <a
            href={organizer.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm text-body underline-offset-4 hover:text-brand-strong hover:underline focus-ring"
          >
            {organizer.addressLines.join(" ")}
          </a>
        </OrganizerRow>
        <OrganizerRow icon={Mail} label="Email">
          <a href={`mailto:${organizer.email}`} className={linkClass}>
            {organizer.email}
          </a>
        </OrganizerRow>
        <OrganizerRow icon={Globe} label="Website QURMA">
          <a href={organizer.website.href} className={linkClass}>
            {organizer.website.label}
          </a>
        </OrganizerRow>
      </ul>
    </section>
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

      {terms.organizer && (
        <OrganizerCard
          organizer={terms.organizer}
          headingLevel={headingLevel}
          textClass={styles.text}
        />
      )}
    </div>
  );
}
