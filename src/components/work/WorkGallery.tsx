"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  workCategories,
  type WorkCategory,
  type WorkItem,
} from "@/data/work";
import { GalleryLightbox } from "@/components/work/GalleryLightbox";
import { PhotoBento } from "@/components/work/PhotoBento";
import { FeaturedFilms } from "@/components/videography/FeaturedFilms";
import { VideoShowcase } from "@/components/videography/VideoShowcase";
import type { PublicVideo } from "@/lib/videos";

type WorkGalleryProps = {
  items: WorkItem[];
  videos: PublicVideo[];
};

function initialCategory(param: string | null): WorkCategory {
  if (
    param === "videography" ||
    param === "video" ||
    param === "invitations" ||
    param === "invitations&creatives"
  ) {
    return "videography";
  }
  if (param === "websites" || param === "websites&portfolios") {
    return "websites&portfolios";
  }
  return "photography";
}

export function WorkGallery({ items, videos }: WorkGalleryProps) {
  const searchParams = useSearchParams();
  const [active, setActive] = useState<WorkCategory>(() =>
    initialCategory(searchParams.get("category")),
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const useBento = active === "photography";
  const isVideography = active === "videography";

  const filtered = useMemo(
    () => items.filter((item) => item.category === active),
    [active, items],
  );

  const closeLightbox = () => setLightboxIndex(null);

  return (
    <div>
      <div
        className="mb-10 flex gap-1.5 overflow-x-visible pb-2 md:gap-2 md:overflow-x-auto"
        role="tablist"
        aria-label="Filter work by category"
      >
        {workCategories.map((category) => {
          const selected = active === category.id;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={[
                "shrink-0 rounded-full px-2 py-1.5 text-[0.68rem] tracking-normal transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-charcoal md:px-4 md:py-2 md:text-sm md:tracking-wide",
                selected
                  ? "bg-button text-cream"
                  : "bg-cream-deep text-charcoal-muted hover:text-charcoal",
              ].join(" ")}
              onClick={() => {
                setActive(category.id);
                setLightboxIndex(null);
              }}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {useBento ? (
        <PhotoBento
          items={filtered.map((item) => ({
            id: item.id,
            src: item.src,
            alt: item.alt,
            aspect: item.aspect,
            title: item.title,
            width: item.width,
            height: item.height,
            offsetX: item.offsetX,
            offsetY: item.offsetY,
            zoom: item.zoom,
          }))}
        />
      ) : isVideography ? (
        <div className="space-y-16">
          <div>
            <FeaturedFilms />
          </div>
          <VideoShowcase videos={videos} />
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 items-start">
          {filtered.map((item, index) => {
            const canLightbox = !item.href;

            return (
              <li key={item.id}>
                <article className="group h-full overflow-hidden">
                  {canLightbox ? (
                    <button
                      type="button"
                      className="relative block w-full text-left"
                      onClick={() => setLightboxIndex(index)}
                      aria-label={`View ${item.title} fullscreen`}
                    >
                      <Image
                        src={item.src}
                        alt={item.alt}
                        width={1600}
                        height={1000}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="block h-auto w-full"
                        loading="lazy"
                        unoptimized={
                          item.src.startsWith("/images/") ||
                          item.src.includes("res.cloudinary.com")
                        }
                      />
                      <span className="pointer-events-none absolute inset-0 bg-charcoal/0 transition group-hover:bg-charcoal/15" />
                    </button>
                  ) : (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative block"
                      aria-label={`Visit ${item.title} website`}
                    >
                      <Image
                        src={item.src}
                        alt={item.alt}
                        width={1600}
                        height={1000}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="block h-auto w-full"
                        loading="lazy"
                        unoptimized={
                          item.src.startsWith("/images/") ||
                          item.src.includes("res.cloudinary.com")
                        }
                      />
                      <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-charcoal/75 via-charcoal/10 to-transparent pb-5 opacity-100 transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
                        <span className="inline-flex items-center justify-center rounded-full bg-button px-5 py-2.5 text-sm font-medium text-cream">
                          Visit Website
                        </span>
                      </div>
                    </a>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {lightboxIndex !== null ? (
        <GalleryLightbox
          items={filtered}
          index={lightboxIndex}
          onClose={closeLightbox}
          onChange={setLightboxIndex}
        />
      ) : null}
    </div>
  );
}
