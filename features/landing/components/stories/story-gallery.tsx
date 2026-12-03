import * as React from "react";
import Image from "next/image";
import {
  GALLERY_CATEGORY_LABELS,
  type GalleryPhoto,
} from "../../lib/content/stories";
import { Eyebrow } from "../section-intro";

interface StoryGalleryProps {
  label: string;
  title: string;
  caption: string;
  photos: readonly GalleryPhoto[];
}

export function StoryGallery({
  label,
  title,
  caption,
  photos,
}: StoryGalleryProps) {
  return (
    <figure>
      <Eyebrow>{label}</Eyebrow>
      <h3 className="mt-2 font-heading text-xl font-bold tracking-tight text-ink sm:text-2xl">
        {title}
      </h3>
      <ul className="reveal-stagger mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {photos.map((photo) => (
          <li
            key={photo.id}
            className="group relative aspect-[4/3] overflow-hidden rounded-[16px] bg-surface sm:rounded-[20px]"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              placeholder="blur"
              quality={60}
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/80 via-night/40 to-transparent p-3 pt-10 sm:p-4 sm:pt-12">
              <p className="font-heading text-[10px] font-semibold tracking-[0.12em] text-brand-frost uppercase sm:text-xs">
                {GALLERY_CATEGORY_LABELS[photo.category]}
              </p>
              <p className="mt-0.5 hidden font-body text-sm leading-snug text-white sm:block">
                {photo.caption}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 font-body text-xs text-muted">
        {caption}
      </figcaption>
    </figure>
  );
}
