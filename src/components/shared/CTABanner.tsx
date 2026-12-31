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
    <section className="bg-charcoal px-6 pt-16 pb-8 text-cream md:pt-24 md:pb-10">
      <FadeIn className="mx-auto flex max-w-7xl flex-col items-start gap-8 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 md:flex-1">
          <h2 className="whitespace-nowrap font-display text-[1.4rem] tracking-tight text-cream sm:text-3xl md:text-4xl lg:text-[2.75rem] xl:text-5xl">
            {title}
          </h2>
          <p className="mt-4 max-w-xl text-sm text-cream/65">{description}</p>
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
