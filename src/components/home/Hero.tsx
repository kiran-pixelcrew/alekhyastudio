import { heroContent } from "@/data/site";
import { Button } from "@/components/shared/Button";
import { LetterReveal } from "@/components/shared/LetterReveal";

export function Hero() {
  const lineOneDelay = 80;
  const lineTwoDelay = lineOneDelay + heroContent.lineOne.length * 16 + 80;
  const ctaDelay = lineTwoDelay + heroContent.lineTwo.length * 16 + 60;

  return (
    <section className="bg-cream px-5 pb-12 pt-28 md:px-8 md:pb-16 md:pt-36">
      <div className="mx-auto max-w-7xl">
        <p
          className="hero-fade text-sm text-charcoal-muted md:text-base"
          style={{ animationDelay: "40ms" }}
        >
          {heroContent.eyebrow}
        </p>
        <h1 className="mt-6 max-w-6xl font-display text-[2rem] leading-[1.15] tracking-tight text-charcoal sm:text-[2.6rem] md:text-5xl lg:text-[3.35rem] lg:leading-[1.12]">
          <span className="block">
            <LetterReveal text={heroContent.lineOne} delay={lineOneDelay} />
          </span>
          <span className="mt-1 block text-charcoal-muted">
            <LetterReveal text={heroContent.lineTwo} delay={lineTwoDelay} />
          </span>
        </h1>
        <div
          className="hero-fade mt-10"
          style={{ animationDelay: `${ctaDelay}ms` }}
        >
          <Button
            href={heroContent.primaryCta.href}
            variant="primary"
            size="lg"
            arrow
          >
            {heroContent.primaryCta.label}
          </Button>
        </div>
      </div>
    </section>
  );
}
