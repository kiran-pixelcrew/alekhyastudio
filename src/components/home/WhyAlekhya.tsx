import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/shared/Button";
import { whyAlekhya } from "@/data/site";

export function WhyAlekhya() {
  return (
    <section className="px-5 py-20 md:px-8 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[minmax(0,0.35fr)_minmax(0,1fr)] md:gap-16">
        <FadeIn>
          <p className="text-sm text-charcoal-muted">{whyAlekhya.eyebrow}</p>
        </FadeIn>
        <FadeIn>
          <h2 className="max-w-3xl font-display text-3xl leading-tight tracking-tight text-charcoal md:text-5xl">
            {whyAlekhya.title}.{" "}
            <span className="text-charcoal-muted">{whyAlekhya.description}</span>
          </h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3">
            {whyAlekhya.points.map((point) => (
              <li key={point.title}>
                <h3 className="font-display text-xl text-charcoal">
                  {point.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-muted">
                  {point.text}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Button href="/about" variant="secondary" size="lg">
              About us ↗
            </Button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
