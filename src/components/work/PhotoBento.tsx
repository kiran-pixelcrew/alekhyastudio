"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ImageWatermark } from "@/components/shared/ImageWatermark";
import { GalleryLightbox } from "@/components/work/GalleryLightbox";
import type { WorkItem } from "@/data/work";
import { groupPhotoSections } from "@/lib/bentoGrid";

export type PhotoBentoItem = {
  id: string;
  src: string;
  alt: string;
  aspect: "portrait" | "landscape" | "square";
  title?: string;
};

type PhotoBentoProps = {
  items: PhotoBentoItem[];
};

const splitSlots = [
  "photo-slot-left",
  "photo-slot-mid-top",
  "photo-slot-mid-bottom",
  "photo-slot-right",
] as const;

export function PhotoBento({ items }: PhotoBentoProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const sections = groupPhotoSections(items);

  useEffect(() => {
    const root = gridRef.current;
    if (!root) return;

    const nodes = [...root.querySelectorAll<HTMLElement>(".reveal")];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -4% 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  const lightboxItems: WorkItem[] = items.map((item) => ({
    id: item.id,
    title: item.title || item.alt,
    category: "photography",
    alt: item.alt,
    src: item.src,
    aspect: item.aspect,
  }));

  return (
    <>
      <div ref={gridRef} className="photo-bento-wrap">
        {sections.map((section) => (
          <ul
            key={`${section.kind}-${section.startIndex}`}
            className={[
              "photo-section",
              section.kind === "trio"
                ? "photo-section-trio"
                : "photo-section-split",
            ].join(" ")}
          >
            {section.items.map((item, slotIndex) => {
              const index = section.startIndex + slotIndex;
              const slotClass =
                section.kind === "split" ? splitSlots[slotIndex] : undefined;

              return (
                <li
                  key={item.id}
                  className={["photo-bento-item reveal", slotClass]
                    .filter(Boolean)
                    .join(" ")}
                  style={{ transitionDelay: `${Math.min(index, 8) * 70}ms` }}
                >
                  <button
                    type="button"
                    className="img-zoom group relative block h-full w-full overflow-hidden text-left"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`View ${item.title || item.alt} fullscreen`}
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 768px) 33vw, 33vw"
                      className="object-cover object-center"
                      loading={index < 4 ? "eager" : "lazy"}
                      unoptimized={
                        item.src.startsWith("/images/") ||
                        item.src.includes("res.cloudinary.com")
                      }
                    />
                    <ImageWatermark />
                    <span className="pointer-events-none absolute inset-0 bg-charcoal/0 transition group-hover:bg-charcoal/10" />
                  </button>
                </li>
              );
            })}
          </ul>
        ))}
      </div>

      {lightboxIndex !== null ? (
        <GalleryLightbox
          items={lightboxItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />
      ) : null}
    </>
  );
}
