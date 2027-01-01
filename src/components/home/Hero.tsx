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

  if (!hasSlides) {
    return (
      <section className="relative overflow-hidden bg-white px-5 pb-[50px] pt-28 md:px-8 md:pt-36">
        <div className="relative mx-auto max-w-7xl">
          <h1 className="max-w-6xl font-display text-[2rem] leading-[1.15] tracking-tight text-charcoal sm:text-[2.6rem] md:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
            <span className="block">
              <LetterReveal text={heroContent.lineOne} delay={lineOneDelay} />
            </span>
            <span className="mt-1 block text-charcoal-muted">
              <LetterReveal text={heroContent.lineTwo} delay={lineTwoDelay} />
            </span>
          </h1>
        </div>
      </section>
    );
  }

  return (
    <section className="relative h-[85vh] overflow-hidden bg-cream">
      <HeroSlideshow slides={slides} />

      <div className="absolute inset-x-0 bottom-14 z-10 px-5 md:bottom-[40px] md:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <h1 className="max-w-6xl text-left font-display text-[1.45rem] leading-[1.2] tracking-tight text-cream sm:text-[2.25rem] sm:leading-[1.15] md:text-[2.6rem] lg:text-[3rem] lg:leading-[1.12]">
            <span className="block">
              <LetterReveal text={heroContent.lineOne} delay={lineOneDelay} />
            </span>
            <span className="mt-1 block text-cream/75">
              <LetterReveal text={heroContent.lineTwo} delay={lineTwoDelay} />
            </span>
          </h1>
        </div>
      </div>
    </section>
  );
}
