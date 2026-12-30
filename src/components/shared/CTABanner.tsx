import { Button } from "./Button";
import { FadeIn } from "./FadeIn";

type CTABannerProps = {
  title: string;
  description: string;
  primary: { href: string; label: string; external?: boolean };
  secondary?: { href: string; label: string; external?: boolean };
};

export function CTABanner({
  title,
  description,
  primary,
  secondary,
}: CTABannerProps) {
  return (
    <section className="bg-charcoal px-6 py-16 text-cream md:py-20">
      <FadeIn className="mx-auto flex max-w-7xl flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl tracking-tight text-cream md:text-5xl">
            {title}
          </h2>
          <p className="mt-4 text-cream/65">{description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button
            href={primary.href}
            external={primary.external}
            variant="secondary"
            size="lg"
            arrow
          >
            {primary.label}
          </Button>
          {secondary ? (
            <Button
              href={secondary.href}
              external={secondary.external}
              variant="ghost"
              size="lg"
              className="border-cream/20 text-cream hover:border-cream hover:bg-cream/10"
            >
              {secondary.label}
            </Button>
          ) : null}
        </div>
      </FadeIn>
    </section>
  );
}
