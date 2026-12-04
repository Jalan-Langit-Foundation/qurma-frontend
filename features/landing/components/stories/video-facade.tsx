"use client";

import * as React from "react";
import Image, { type StaticImageData } from "next/image";
import { Play } from "lucide-react";
import { ExternalLink } from "@/components/ui/external-link";

interface VideoFacadeProps {
  youtubeId: string;
  title: string;
  playLabel: string;
  badge: string;
  thumbnail: StaticImageData;
  fallbackLabel: string;
}

/**
 * Video YouTube dengan thumbnail resmi. Iframe baru dimuat setelah tombol
 * play diklik: tidak autoplay, halaman tetap ringan, dan tidak ada cookie
 * YouTube sebelum diputar (domain youtube-nocookie).
 */
export function VideoFacade({
  youtubeId,
  title,
  playLabel,
  badge,
  thumbnail,
  fallbackLabel,
}: VideoFacadeProps) {
  const [playing, setPlaying] = React.useState(false);
  const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}`;

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden rounded-[20px] bg-night shadow-brand sm:rounded-[28px]">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={playLabel}
            className="group absolute inset-0 block h-full w-full cursor-pointer focus-visible:outline-none"
          >
            <Image
              src={thumbnail}
              alt=""
              fill
              placeholder="blur"
              quality={60}
              sizes="(min-width: 1280px) 1200px, calc(100vw - 32px)"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-night/25 transition-colors group-hover:bg-night/15"
            />
            <span
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-lg ring-8 ring-white/30 transition-transform group-hover:scale-105 group-focus-visible:ring-brand sm:h-20 sm:w-20"
            >
              <Play className="ml-1 h-7 w-7 fill-brand text-brand sm:h-8 sm:w-8" />
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-3 left-3 rounded-full bg-night/70 px-3 py-1.5 font-heading text-xs font-semibold text-white backdrop-blur-sm sm:bottom-5 sm:left-5 sm:text-sm"
            >
              {badge}
            </span>
          </button>
        )}
      </div>
      <p className="mt-3 font-body text-xs text-muted">
        Video tidak dapat diputar?{" "}
        <ExternalLink
          href={watchUrl}
          className="font-semibold text-brand-strong underline-offset-2 hover:underline"
        >
          {fallbackLabel}
        </ExternalLink>
      </p>
    </div>
  );
}
