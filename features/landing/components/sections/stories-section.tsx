import * as React from "react";
import { SECTION_IDS } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { STORIES_CONTENT } from "../../lib/content/stories";
import {
  isPublishable,
  TESTIMONIALS_CONTENT,
} from "../../lib/content/testimonials";
import { LandingSection } from "../landing-section";
import { SectionIntro } from "../section-intro";
import { DistributionMap } from "../stories/distribution-map";
import { StoryGallery } from "../stories/story-gallery";
import { TestimonialCard } from "../stories/testimonial-card";
import { VideoFacade } from "../stories/video-facade";

/**
 * "Jejak Kebaikan QURMA": pengantar → aftermovie → peta sebaran →
 * galeri → testimoni. Menggantikan section Testimoni & Dokumentasi.
 */
export function StoriesSection() {
  const { label, headline, description, video, map, gallery } = STORIES_CONTENT;
  const testimonials = TESTIMONIALS_CONTENT.items.filter(isPublishable);

  return (
    <LandingSection id={SECTION_IDS.stories} label={label} tone="white">
      <SectionIntro
        label={label}
        headline={headline}
        description={description}
      />

      <div className="mt-10 flex flex-col gap-12 sm:mt-14 sm:gap-16">
        <VideoFacade {...video} />

        <DistributionMap {...map} />

        <StoryGallery {...gallery} />

        {testimonials.length > 0 && (
          <div>
            <SectionIntro
              label={TESTIMONIALS_CONTENT.label}
              headline={TESTIMONIALS_CONTENT.headline}
              description={TESTIMONIALS_CONTENT.description}
              layout="stacked"
            />
            <ul
              className={cn(
                "reveal-stagger mt-8 grid grid-cols-1 gap-4 sm:mt-10 lg:gap-6",
                testimonials.length > 1 && "md:grid-cols-2",
              )}
            >
              {testimonials.map((item, index) => (
                <li key={item.id} className="flex">
                  <TestimonialCard
                    item={item}
                    tone={index % 2 === 0 ? "light" : "dark"}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </LandingSection>
  );
}
