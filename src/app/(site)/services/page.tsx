import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/shared/Button";
import { CTABanner } from "@/components/shared/CTABanner";
import { services } from "@/data/services";
import { site, threeCrafts } from "@/data/site";

export const metadata: Metadata = {
  title: "Services",
  description: threeCrafts.intro,
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow={threeCrafts.eyebrow}
        title={threeCrafts.title}
        description={threeCrafts.intro}
      >
        <Button href="/contact" variant="primary" size="lg" arrow>
          Book your event
        </Button>
      </PageHero>

      <section className="px-5 py-16 md:px-8 md:py-24">
        <div className="mx-auto max-w-7xl">
          <ul className="divide-y divide-charcoal/10 border-y border-charcoal/10">
            {services.map((service, i) => (
              <FadeIn key={service.id} delay={i * 40}>
                <li className="grid gap-6 py-10 lg:grid-cols-[1fr_1.2fr_auto] lg:items-end">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-terracotta">
                      {service.eyebrow}
                    </p>
                    <h2 className="mt-2 font-display text-3xl text-charcoal md:text-4xl">
                      <Link
                        href={service.href}
                        className="transition hover:text-terracotta"
                      >
                        {service.title}
                      </Link>
                    </h2>
                    <p className="mt-3 font-display text-lg text-terracotta">
                      {service.tagline}
                    </p>
                  </div>
                  <div>
                    <p className="text-charcoal-muted">{service.description}</p>
                    <ul className="mt-4 flex flex-wrap gap-x-1 gap-y-2">
                      {service.highlights.map((item, index, arr) => (
                        <li
                          key={item}
                          className="text-xs uppercase tracking-[0.12em] text-charcoal/55"
                        >
                          {item}
                          {index < arr.length - 1 ? (
                            <span className="mx-2 text-charcoal/25">·</span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                    <Button href={service.href} variant="ghost" size="sm">
                      Learn more
                    </Button>
                    <Button href={service.cta.href} variant="primary" size="sm">
                      {service.cta.label}
                    </Button>
                  </div>
                </li>
              </FadeIn>
            ))}
          </ul>

          <FadeIn>
            <p className="mx-auto mt-16 max-w-3xl border-t border-charcoal/10 pt-10 text-center font-display text-xl leading-relaxed text-charcoal-muted md:text-2xl">
              {threeCrafts.closing}
            </p>
          </FadeIn>
        </div>
      </section>

      <CTABanner
        title="Not sure where to begin?"
        description="Many clients need photography and videography together — tell us about your show and we'll map the right path."
        primary={{ href: "/contact", label: "Book your event" }}
        secondary={{ href: site.whatsapp, label: "WhatsApp Us", external: true }}
      />
    </>
  );
}
