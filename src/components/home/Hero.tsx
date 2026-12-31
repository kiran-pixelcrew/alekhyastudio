import { heroContent } from "@/data/site";
import type { HeroSlide } from "@/data/hero";
import { HeroSlideshow } from "@/components/home/HeroSlideshow";
import { LetterReveal } from "@/components/shared/LetterReveal";

type HeroProps = {
  slides: HeroSlide[];
};

export function Hero({ slides }: HeroProps) {
  const lineOneDelay = 80;
  const lineTwoDelay = lineOneDelay + heroContent.lineOne.length * 16 + 80;
  const hasSlides = slides.length > 0;

  return (
    <section className="relative h-[85vh] overflow-hidden bg-cream">
      {/* Fallback background until admin hero images are available. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cream via-cream-soft to-cream-deep"
      />
      <HeroSlideshow slides={slides} />

      <div className="absolute inset-x-0 bottom-14 z-10 px-5 md:bottom-[40px] md:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <h1
            className={`max-w-6xl text-left font-display text-[1.45rem] leading-[1.2] tracking-tight sm:text-[2.25rem] sm:leading-[1.15] md:text-[2.6rem] lg:text-[3rem] lg:leading-[1.12] ${hasSlides ? "text-cream" : "text-charcoal"}`}
          >
            <span className="block">
              <LetterReveal text={heroContent.lineOne} delay={lineOneDelay} />
            </span>
            <span className={`mt-1 block ${hasSlides ? "text-cream/75" : "text-charcoal-muted"}`}>
              <LetterReveal text={heroContent.lineTwo} delay={lineTwoDelay} />
            </span>
          </h1>
        </div>
      </div>
    </section>
  );
}
