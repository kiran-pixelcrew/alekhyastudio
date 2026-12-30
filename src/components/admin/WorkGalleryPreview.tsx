"use client";

import { useEffect, useRef, useState } from "react";
import { PhotoBento, type PhotoBentoItem } from "@/components/work/PhotoBento";

/** Width of the gallery on /work: page padding off, capped at max-w-7xl. */
function publicGalleryWidth() {
  const viewport = document.documentElement.clientWidth;
  const padding = window.matchMedia("(min-width: 768px)").matches ? 64 : 40;
  return Math.min(viewport - padding, 1280);
}

/**
 * The public gallery component, laid out at the public width and then scaled to
 * fit the admin column, so proportions and crops match the live page. This is
 * the only place the layout can be edited.
 */
export function WorkGalleryPreview({
  version,
  onSaved,
}: {
  version: number;
  onSaved: () => void;
}) {
  const [items, setItems] = useState<PhotoBentoItem[] | null>(null);
  const [size, setSize] = useState({ width: 0, scale: 1 });
  const [failed, setFailed] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const [gallery, setGallery] = useState<HTMLDivElement | null>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/admin/work-preview", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Preview request failed");
        const data = await res.json();
        if (cancelled) return;
        setItems(
          data.images.map((image: PhotoBentoItem) => ({
            ...image,
            title: image.alt,
          })),
        );
        setFailed(false);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    void load();
    window.addEventListener("focus", load);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", load);
    };
  }, [version]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;

    const measure = () => {
      const width = publicGalleryWidth();
      setSize({ width, scale: Math.min(1, box.clientWidth / width) });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // A transform doesn't shrink the layout box, so size the wrapper by hand.
  useEffect(() => {
    if (!gallery) return;
    const observer = new ResizeObserver(() => {
      setHeight(gallery.offsetHeight);
    });
    observer.observe(gallery);
    return () => observer.disconnect();
  }, [gallery]);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-display text-2xl text-charcoal">
          Work page preview
        </h2>
        <a
          href="https://www.alekhyastudio.com/work"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-button underline-offset-4 hover:underline"
        >
          Open live site
        </a>
      </div>
      <div ref={boxRef} className="overflow-hidden">
        {failed ? (
          <p className="text-charcoal-muted">Unable to load the preview.</p>
        ) : items === null ? (
          <p className="text-charcoal-muted">Loading preview…</p>
        ) : items.length === 0 ? (
          <p className="text-charcoal-muted">No Work photos are on the site.</p>
        ) : size.width > 0 ? (
          <div style={{ height: height * size.scale }}>
            {/* transform, not zoom: pointer and element positions stay in step */}
            <div
              ref={setGallery}
              className="origin-top-left"
              style={{
                width: size.width,
                transform: `scale(${size.scale})`,
                // Keeps the edit buttons full size inside the scaled preview.
                ["--preview-unzoom" as string]: 1 / size.scale,
              }}
            >
              <PhotoBento items={items} editable onSaved={onSaved} />
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
