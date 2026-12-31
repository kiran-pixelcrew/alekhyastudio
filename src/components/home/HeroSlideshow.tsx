"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { HeroSlide } from "@/data/hero";

const SLIDE_MS = 5500;

type HeroSlideshowProps = {
  slides: HeroSlide[];
};

export function HeroSlideshow({ slides }: HeroSlideshowProps) {
  const [index, setIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const images = useMemo(() => {
    const matching = slides.filter((slide) =>
      isMobile ? slide.screen === "mobile" || slide.screen === "both" : slide.screen !== "mobile",
    );
    // Until mobile photos are uploaded, keep showing the desktop hero set.
    const chosen = matching.length > 0 ? matching : slides;
    return chosen.map((slide) => ({
      id: slide.id,
      src: isMobile ? slide.mobile || slide.desktop : slide.desktop,
      position: isMobile ? slide.mobilePosition : slide.desktopPosition,
    }));
  }, [isMobile, slides]);

  useEffect(() => {
    setIndex(0);
  }, [images.length, isMobile]);

  useEffect(() => {
    if (images.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % images.length);
    }, SLIDE_MS);

    return () => window.clearInterval(timer);
  }, [images.length]);

  if (images.length === 0) return null;

  return (
    <div aria-hidden className="absolute inset-0">
      {images.map((image, slideIndex) => (
        <div
          key={image.id}
          className={`hero-slide absolute inset-0 ${slideIndex === index ? "is-active" : ""}`}
        >
          <Image
            src={image.src}
            alt=""
            fill
            priority={slideIndex === 0}
            sizes="100vw"
            className="object-cover"
            style={image.position ? { objectPosition: image.position } : undefined}
          />
        </div>
      ))}
      <div className="absolute inset-0 bg-charcoal/55" />
    </div>
  );
}
