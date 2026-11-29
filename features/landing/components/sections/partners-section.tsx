import * as React from "react";
import Image from "next/image";
import { SECTION_IDS } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { PARTNERS_CONTENT } from "../../lib/content/partners";
import { LandingSection } from "../landing-section";
import { SectionIntro } from "../section-intro";

const LOGO_HEIGHT = {
  wide: "h-10 sm:h-12",
  square: "h-16 sm:h-20",
} as const;

export function PartnersSection() {
  const { label, headline, description, partners } = PARTNERS_CONTENT;

  return (
    <LandingSection id={SECTION_IDS.partners} label={label} tone="white">
      <SectionIntro
        label={label}
        headline={headline}
        description={description}
      />

      <div className="reveal mt-10 rounded-[20px] border border-line bg-white px-5 py-8 shadow-card sm:mt-14 sm:rounded-[28px] sm:px-8 sm:py-10">
        <ul className="flex flex-wrap justify-center gap-y-10">
          {partners.map((partner) => (
            <li
              key={partner.id}
              className="flex w-1/2 flex-col items-center px-3 text-center sm:w-1/3 lg:w-1/5"
            >
              <div className="flex h-16 w-full items-center justify-center sm:h-20">
                <Image
                  src={partner.logo}
                  alt=""
                  sizes="200px"
                  className={cn(
                    "w-auto max-w-full object-contain",
                    LOGO_HEIGHT[partner.shape],
                  )}
                />
              </div>
              <p className="mt-4 font-heading text-sm font-semibold text-ink">
                {partner.name}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </LandingSection>
  );
}
