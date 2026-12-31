import type { ReactNode } from "react";
import { LetterReveal } from "@/components/shared/LetterReveal";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
  flushBottom?: boolean;
};

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  flushBottom = false,
}: PageHeroProps) {
  return (
    <section
      className={`bg-cream px-5 pt-28 md:px-8 md:pt-36 ${
        flushBottom ? "pb-0" : "pb-16 md:pb-24"
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <p
          className="hero-fade text-sm text-charcoal-muted"
          style={{ animationDelay: "40ms" }}
        >
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-4xl font-display text-4xl leading-[1.12] tracking-tight text-charcoal sm:text-5xl md:text-6xl">
          <LetterReveal text={title} delay={80} />
        </h1>
        <p
          className="hero-fade mt-5 max-w-2xl text-base leading-relaxed text-charcoal-muted md:text-lg"
          style={{ animationDelay: "220ms" }}
        >
          {description}
        </p>
        {children ? (
          <div className="hero-fade mt-8" style={{ animationDelay: "320ms" }}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}
